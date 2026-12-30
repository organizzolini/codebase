import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import numberToWords from "number-to-words";
import { Repository } from "typeorm";

import {
  AdjectiveInflection,
  type Form,
  Lexeme,
  NounInflection,
  PrincipalPart,
  Translation,
  UninflectedInflection,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { FormsBuilderService } from "../lexemes/modules/forms/modules/forms-builder/forms-builder.service";
import { FormsTransientWordsService } from "../lexemes/modules/forms/modules/forms-transient-words/forms-transient-words.service";
import { WordsService } from "../lexemes/modules/words/words.service";
import { NumeralsService } from "../numerals/numerals.service";

import {
  MANUAL_DECLINED_LEXEMES,
  MANUAL_LEXEMES_TO_DELETE,
  PRAENOMEN_ABBREVIATIONS,
} from "./manual.constants";

import type {
  ManualDeclinedLexeme,
  ManualLexemeParts,
  ManualPraenomenAbbreviation,
} from "./manual.types";

/**
 * Ingests manually-curated dictionary lexemes (hic, ille, omnis, Roman numerals).
 */
@Injectable()
export class ManualService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Lexeme)
    private readonly lexemesRepository: Repository<Lexeme>,
    private readonly wordsService: WordsService,
    private readonly numeralsService: NumeralsService,
    private readonly formsBuilderService: FormsBuilderService,
    private readonly transientWordsService: FormsTransientWordsService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ManualService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds a curated pronoun or adjective with its declined forms. */
  private buildDeclinedLexeme(declined: ManualDeclinedLexeme): Lexeme {
    const { declension, forms, lemma, partOfSpeech, translations } = declined;
    const lexeme = this.buildLexeme({
      inflection: Object.assign(new AdjectiveInflection(), {
        declension,
        degree: "positive" as const,
      }),
      lemma,
      partOfSpeech,
      principalParts: (["masculine", "feminine", "neuter"] as const).map(
        (gender) => [gender, forms[gender].nominative.singular[0]],
      ),
      translations,
    });
    lexeme.forms = this.formsBuilderService.buildFormsForPartOfSpeech(
      "adjective",
      forms,
      lexeme,
    );
    return lexeme;
  }

  /** Builds a lexeme under the disambiguator kept for manual entries. */
  private buildLexeme(parts: ManualLexemeParts): Lexeme {
    const { inflection, lemma, partOfSpeech } = parts;
    const lexeme = Object.assign(new Lexeme(), {
      disambiguator: 100,
      inflection,
      lemma,
      partOfSpeech,
    });
    lexeme.principalParts = parts.principalParts.map(([name, text]) =>
      Object.assign(new PrincipalPart(), { name, text: [text] }),
    );
    lexeme.translations = parts.translations.map(
      (translation) => new Translation(translation, lexeme),
    );
    return lexeme;
  }

  /** Builds the noun a praenomen abbreviation stands for. */
  private buildPraenomenLexeme(
    abbreviation: string,
    praenomen: ManualPraenomenAbbreviation,
  ): Lexeme {
    const { feminine, masculine } = praenomen;
    const names = [
      ...(masculine ? [`${masculine} (male)`] : []),
      ...(feminine ? [`${feminine} (female)`] : []),
    ];
    return this.buildLexeme({
      inflection: Object.assign(new NounInflection(), {
        declension: "" as const,
        gender: this.resolvePraenomenGender(praenomen),
      }),
      lemma: abbreviation,
      partOfSpeech: "noun",
      principalParts: [
        ["letters", abbreviation],
        ["period", `${abbreviation}.`],
      ],
      translations: names.map((name) => `Praenomen abbreviation: ${name}`),
    });
  }

  /**
   * Ingests praenomen abbreviations in the manual lexeme ingestion pipeline.
   */
  private async ingestPraenomenAbbreviations(): Promise<void> {
    this.logger.info("🏷️ Ingesting praenomen abbreviations");
    const praenomenEntries = Object.entries(PRAENOMEN_ABBREVIATIONS);

    for (const [abbreviation, praenomen] of praenomenEntries) {
      await this.createManual(
        this.buildPraenomenLexeme(abbreviation, praenomen),
      );
    }
    this.logger.info("🏷️ Ingested praenomen abbreviations");
  }

  /**
   * Ingests roman numerals in the manual lexeme ingestion pipeline.
   */
  private async ingestRomanNumerals(): Promise<void> {
    this.logger.info("🔢 Ingesting Roman numerals");
    const total = 3999;
    for (let index = 1; index < 4000; index++) {
      const roman = this.numeralsService.toRoman(index).toLowerCase();
      await this.createManual(
        this.buildLexeme({
          inflection: new UninflectedInflection(),
          lemma: roman,
          partOfSpeech: "numeral",
          principalParts: [["masculine", roman]],
          translations: [
            `Roman numeral: ${index} (${numberToWords.toWords(index)})`,
          ],
        }),
      );
      if (index % 500 === 0) {
        this.logger.debug("🔢 Ingesting Roman numerals", undefined, {
          current: index,
          total,
        });
      }
    }
    this.logger.info("🔢 Ingested Roman numerals");
  }

  /** Links each manual form to the words it is written as, so literature can reach them. */
  private async linkFormWords(
    lexeme: Lexeme,
    forms: Form[] | undefined,
  ): Promise<void> {
    const formsByWord = new Map<string, Set<Form>>();
    for (const form of forms ?? []) {
      for (const word of this.transientWordsService.getTransientWords(form)) {
        const plain = word.normalize("NFD").replaceAll(/[\u0300-\u036F]/gu, "");
        formsByWord.set(plain, (formsByWord.get(plain) ?? new Set()).add(form));
      }
    }
    if (formsByWord.size > 0) {
      await this.wordsService.upsertWordsAndJunctions(formsByWord, lexeme);
    }
  }

  /**
   * Resolves praenomen gender for manual lexeme ingestion.
   */
  private resolvePraenomenGender(
    praenomen: ManualPraenomenAbbreviation,
  ): string {
    if (praenomen.masculine && !praenomen.feminine) return "masculine";
    if (!praenomen.masculine && praenomen.feminine) return "feminine";
    return "neuter";
  }

  // 🌎 Public Methods

  /** Replaces any row with the same lemma and disambiguator, then saves `manual`. The reload is kept: cascaded forms need the generated id. */
  async createManual(manual: Lexeme): Promise<void> {
    await this.deleteManual(manual.lemma, manual.disambiguator);
    this.logger.info("✏️ Creating lemma:disambiguator", undefined, {
      disambiguator: manual.disambiguator,
      lemma: manual.lemma,
    });
    const lexeme = await this.lexemesRepository.save(manual);
    await this.wordsService.ingestLexemeWords(lexeme);
    await this.linkFormWords(lexeme, lexeme.forms);
    this.logger.info("✏️ Created lemma:disambiguator", undefined, {
      disambiguator: manual.disambiguator,
      lemma: manual.lemma,
    });
  }

  /** Removes the `Lexeme` row identified by `lemma` and `disambiguator` from the database. */
  async deleteManual(lemma: string, disambiguator: number): Promise<void> {
    this.logger.info("🗑️ Deleting lemma:disambiguator", undefined, {
      disambiguator,
      lemma,
    });
    await this.lexemesRepository.delete({ disambiguator, lemma });
    this.logger.info("🗑️ Deleted lemma:disambiguator", undefined, {
      disambiguator,
      lemma,
    });
  }

  /** Runs the full manual-lexeme pipeline: deletes stale overrides, re-creates
   * hic/ille/omnis lexemes, populates praenomen abbreviations, and ingests
   * Roman numeral lexemes I–MMMCMXCIX. */
  async ingestManual(): Promise<void> {
    this.logger.info("📋 Ingesting manual lexemes");

    for (const { disambiguator, lemma } of MANUAL_LEXEMES_TO_DELETE) {
      await this.deleteManual(lemma, disambiguator);
    }

    for (const declined of MANUAL_DECLINED_LEXEMES) {
      await this.createManual(this.buildDeclinedLexeme(declined));
    }

    await this.ingestPraenomenAbbreviations();
    await this.ingestRomanNumerals();

    this.logger.info("📋 Ingested manual lexemes");
  }
}
