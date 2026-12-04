import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import numberToWords from "number-to-words";
import { Repository } from "typeorm";

import {
  AdjectivalForm,
  AdjectiveInflection,
  type Form,
  type FormCase,
  type FormGender,
  type FormNumber,
  Lexeme,
  NounInflection,
  PrincipalPart,
  Translation,
  UninflectedInflection,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { WordsService } from "../lexemes/modules/words/words.service";
import { NumeralsService } from "../numerals/numerals.service";

import {
  MANUAL_FORM_WORDS,
  MANUAL_LEXEMES_TO_DELETE,
  PRAENOMEN_ABBREVIATIONS,
} from "./manual.constants";

import type { ManualPraenomenAbbreviation } from "./manual.types";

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
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ManualService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds gendered principal parts for manual lexeme ingestion.
   */
  private buildGenderedPrincipalParts(
    masculine: string,
    feminine: string,
    neuter: string,
  ): PrincipalPart[] {
    const masculinePrincipalPart = new PrincipalPart();
    masculinePrincipalPart.name = "masculine";
    masculinePrincipalPart.text = [masculine];

    const femininePrincipalPart = new PrincipalPart();
    femininePrincipalPart.name = "feminine";
    femininePrincipalPart.text = [feminine];

    const neuterPrincipalPart = new PrincipalPart();
    neuterPrincipalPart.name = "neuter";
    neuterPrincipalPart.text = [neuter];

    return [masculinePrincipalPart, femininePrincipalPart, neuterPrincipalPart];
  }

  /**
   * Creates a manual pronoun template for `hic` with predefined declension forms,
   * principal parts, and canonical translations.
   */
  private buildHicTemplate(): Lexeme {
    const lexeme = new Lexeme();
    lexeme.lemma = "hic";

    lexeme.disambiguator = 100;
    lexeme.partOfSpeech = "pronoun";

    const inflection = new AdjectiveInflection();
    inflection.declension = "first/second";
    inflection.degree = "positive";
    lexeme.inflection = inflection;

    lexeme.principalParts = this.buildGenderedPrincipalParts(
      "hic",
      "haec",
      "hoc",
    );

    lexeme.translations = [
      new Translation("he, she, it; ", lexeme),
      new Translation("this (thing); these (things)", lexeme),
    ];

    lexeme.forms = this.buildAdjectivalForms({
      feminine: {
        ablative: { plural: ["hīs"], singular: ["hāc"] },
        accusative: { plural: ["hās"], singular: ["hanc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hārum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["hae"], singular: ["haec"] },
      },
      masculine: {
        ablative: { plural: ["hīs"], singular: ["hōc"] },
        accusative: { plural: ["hōs"], singular: ["hunc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hōrum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["hī"], singular: ["hic"] },
      },
      neuter: {
        ablative: { plural: ["hīs"], singular: ["hōc"] },
        accusative: { plural: ["haec"], singular: ["hoc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hōrum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["haec"], singular: ["hoc"] },
      },
    });

    return lexeme;
  }

  /**
   * Creates a manual pronoun template for `ille` with predefined declension forms,
   * principal parts, and canonical translations.
   */
  private buildIlleTemplate(): Lexeme {
    const lexeme = new Lexeme();
    lexeme.lemma = "ille";

    lexeme.disambiguator = 100;
    lexeme.partOfSpeech = "pronoun";

    const inflection = new AdjectiveInflection();
    inflection.declension = "first/second";
    inflection.degree = "positive";
    lexeme.inflection = inflection;

    lexeme.principalParts = this.buildGenderedPrincipalParts(
      "ille",
      "illa",
      "illud",
    );

    lexeme.translations = [
      new Translation("that (thing); those (things)", lexeme),
      new Translation(
        "(Vulgar Latin) he, she, it (third-person personal pronoun)",
        lexeme,
      ),
    ];

    lexeme.forms = this.buildAdjectivalForms({
      feminine: {
        ablative: { plural: ["illīs"], singular: ["illā"] },
        accusative: { plural: ["illās"], singular: ["illam"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illārum"], singular: ["illīus"] },
        nominative: { plural: ["illae"], singular: ["illa"] },
      },
      masculine: {
        ablative: { plural: ["illīs"], singular: ["illō"] },
        accusative: { plural: ["illōs"], singular: ["illum"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illōrum"], singular: ["illīus"] },
        nominative: { plural: ["illī"], singular: ["ille"] },
      },
      neuter: {
        ablative: { plural: ["illīs"], singular: ["illōc"] },
        accusative: { plural: ["illa"], singular: ["illud"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illōrum"], singular: ["illīus"] },
        nominative: { plural: ["illa"], singular: ["illud"] },
      },
    });

    return lexeme;
  }

  /**
   * Creates a manual adjective template for `omnis` with third-declension forms
   * and normalized translation text.
   */
  private buildOmnisTemplate(): Lexeme {
    const lexeme = new Lexeme();
    lexeme.lemma = "omnis";

    lexeme.disambiguator = 100;
    lexeme.partOfSpeech = "adjective";

    const inflection = new AdjectiveInflection();
    inflection.declension = "third";
    inflection.degree = "positive";
    lexeme.inflection = inflection;

    lexeme.principalParts = this.buildGenderedPrincipalParts(
      "omnis",
      "omnis",
      "omne",
    );

    lexeme.translations = [new Translation("every (sg), all (pl)", lexeme)];

    lexeme.forms = this.buildAdjectivalForms({
      feminine: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnēs", "omnīs"], singular: ["omnem"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnēs"], singular: ["omnis"] },
        vocative: { plural: ["omnēs"], singular: ["omnis"] },
      },
      masculine: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnēs", "omnīs"], singular: ["omnem"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnēs"], singular: ["omnis"] },
        vocative: { plural: ["omnēs"], singular: ["omnis"] },
      },
      neuter: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnia"], singular: ["omne"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnia"], singular: ["omne"] },
        vocative: { plural: ["omnia"], singular: ["omne"] },
      },
    });

    return lexeme;
  }

  /**
   * Builds praenomen lexeme for manual lexeme ingestion.
   */
  private buildPraenomenLexeme(
    abbreviation: string,
    praenomen: ManualPraenomenAbbreviation,
  ): Lexeme {
    const lexeme = this.buildPraenomenAbbreviationTemplate();
    lexeme.lemma = abbreviation;
    if (lexeme.principalParts[0]) {
      lexeme.principalParts[0].text = [abbreviation];
    }
    if (lexeme.principalParts[1]) {
      lexeme.principalParts[1].text = [`${abbreviation}.`];
    }
    lexeme.translations = this.buildPraenomenTranslations(praenomen, lexeme);
    const inflection = lexeme.inflection;
    if (inflection && "gender" in inflection) {
      inflection.gender = this.resolvePraenomenGender(praenomen);
    }
    return lexeme;
  }

  /**
   * Builds praenomen translations for manual lexeme ingestion.
   */
  private buildPraenomenTranslations(
    praenomen: ManualPraenomenAbbreviation,
    lexeme: Lexeme,
  ): Translation[] {
    const translations: Translation[] = [];
    if (praenomen.masculine) {
      translations.push(
        new Translation(
          `Praenomen abbreviation: ${praenomen.masculine} (male)`,
          lexeme,
        ),
      );
    }
    if (praenomen.feminine) {
      translations.push(
        new Translation(
          `Praenomen abbreviation: ${praenomen.feminine} (female)`,
          lexeme,
        ),
      );
    }
    return translations;
  }

  /**
   * Creates a strongly-typed adjectival form from string form dimensions.
   */
  private createAdjectivalForm({
    caseName,
    gender,
    number,
  }: {
    caseName: string;
    gender: string;
    number: string;
  }): AdjectivalForm {
    const form = new AdjectivalForm();
    form.gender = gender as FormGender; // type-coverage:ignore-line
    form.case = caseName as FormCase; // type-coverage:ignore-line
    form.number = number as FormNumber; // type-coverage:ignore-line
    return form;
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
      const lexeme = this.buildRomanNumeralTemplate();
      lexeme.lemma = roman;
      if (lexeme.principalParts[0]) {
        lexeme.principalParts[0].text = [roman];
      }
      lexeme.translations = [
        new Translation(
          `Roman numeral: ${index} (${numberToWords.toWords(index)})`,
          lexeme,
        ),
      ];
      await this.createManual(lexeme);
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
      for (const word of MANUAL_FORM_WORDS.get(form) ?? []) {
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
  private resolvePraenomenGender(praenomen: {
    feminine?: string;
    masculine?: string;
  }): string {
    if (praenomen.masculine && !praenomen.feminine) return "masculine";
    if (!praenomen.masculine && praenomen.feminine) return "feminine";
    return "neuter";
  }

  // 🌎 Public Methods

  /**
   * Builds adjectival forms for manual lexeme ingestion.
   */
  public buildAdjectivalForms(
    rawForms: Record<string, Record<string, Record<string, string[]>>>,
  ): AdjectivalForm[] {
    return Object.entries(rawForms).flatMap(([gender, cases]) => {
      return Object.entries(cases).flatMap(([caseName, numbers]) => {
        return Object.entries(numbers).flatMap(([number, values]) => {
          if (values.length === 0) {
            return [];
          }

          const form = this.createAdjectivalForm({ caseName, gender, number });
          MANUAL_FORM_WORDS.set(form, values);
          return [form];
        });
      });
    });
  }

  /**
   * Creates a reusable noun template used to expand praenomen abbreviations.
   */
  public buildPraenomenAbbreviationTemplate(): Lexeme {
    const lexeme = new Lexeme();
    lexeme.disambiguator = 100;
    lexeme.partOfSpeech = "noun";

    const inflection = new NounInflection();
    inflection.declension = "";
    lexeme.inflection = inflection;

    const lettersPrincipalPart = new PrincipalPart();
    lettersPrincipalPart.name = "letters";

    const periodPrincipalPart = new PrincipalPart();
    periodPrincipalPart.name = "period";

    lexeme.principalParts = [lettersPrincipalPart, periodPrincipalPart];

    return lexeme;
  }

  /**
   * Creates a reusable numeral template for manual Roman numeral entries.
   */
  public buildRomanNumeralTemplate(): Lexeme {
    const lexeme = new Lexeme();
    lexeme.disambiguator = 100;
    lexeme.partOfSpeech = "numeral";

    const inflection = new UninflectedInflection();
    lexeme.inflection = inflection;

    const principalPart = new PrincipalPart();
    principalPart.name = "masculine";

    lexeme.principalParts = [principalPart];

    return lexeme;
  }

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

    await this.createManual(this.buildHicTemplate());
    await this.createManual(this.buildIlleTemplate());
    await this.createManual(this.buildOmnisTemplate());

    await this.ingestPraenomenAbbreviations();
    await this.ingestRomanNumerals();

    this.logger.info("📋 Ingested manual lexemes");
  }
}
