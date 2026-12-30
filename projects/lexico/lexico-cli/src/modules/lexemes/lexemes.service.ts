import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as cheerio from "cheerio";
import { Repository } from "typeorm";

import { Lexeme } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { LEXICO_INGESTION_BY_ID } from "../ingestion-run/ingestion-run.constants";

import { skipPOS, validPOS } from "./lexemes.constants";
import { EtymologyService } from "./modules/etymology/etymology.service";
import { FormsService } from "./modules/forms/forms.service";
import { FormsBuilderService } from "./modules/forms/modules/forms-builder/forms-builder.service";
import { PartOfSpeechService } from "./modules/part-of-speech/part-of-speech.service";
import { PrincipalPartsService } from "./modules/principal-parts/principal-parts.service";
import { PronunciationService } from "./modules/pronunciation/pronunciation.service";
import { TranslationsService } from "./modules/translations/translations.service";
import { WordsService } from "./modules/words/words.service";

import type { PartOfSpeech, WiktionaryPage } from "@codebase/lexico-db";
import type { AnyNode } from "domhandler";
import type { EntityManager } from "typeorm";

/**
 * Coordinates conversion of Wiktionary lemma sections into persisted `Lexeme`
 * graphs, delegating specialized parsing to domain services.
 */
@Injectable()
export class LexemesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    private readonly logger: LoggerService,
    private readonly etymologyService: EtymologyService,
    private readonly formsBuilderService: FormsBuilderService,
    private readonly formsService: FormsService,
    private readonly partOfSpeechService: PartOfSpeechService,
    private readonly principalPartsService: PrincipalPartsService,
    private readonly pronunciationService: PronunciationService,
    private readonly translationsService: TranslationsService,
    private readonly wordsService: WordsService,
  ) {
    this.logger.setContext(LexemesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds structured data used during lexeme parsing and persistence.
   */
  private buildLexeme(
    word: string,
    index: number,
    partOfSpeech: PartOfSpeech,
  ): Lexeme {
    const lexeme = new Lexeme();
    lexeme.lemma = this.normalize(word);
    lexeme.disambiguator = index;
    lexeme.partOfSpeech = partOfSpeech;
    return lexeme;
  }

  /**
   * Handles an internal workflow step for lexeme parsing and persistence.
   */
  private async enrichLexeme(args: {
    $: cheerio.CheerioAPI;
    elt: AnyNode;
    firstPrincipalPartName: string;
    lexeme: Lexeme;
    partOfSpeech: PartOfSpeech;
  }): Promise<void> {
    const { $, elt, firstPrincipalPartName, lexeme, partOfSpeech } = args;
    const { macronizedWord, principalParts } =
      this.principalPartsService.parsePrincipalParts({
        $,
        elt,
        firstPrincipalPartName,
        lexeme,
      });
    lexeme.principalParts = principalParts;

    lexeme.inflection = this.partOfSpeechService.ingestInflection({
      $,
      elt,
      pos: partOfSpeech,
      principalParts,
    });

    const translations = this.translationsService.parseTranslations(
      $,
      elt,
      lexeme,
    );
    const { etymology, participleTranslation } = this.etymologyService.parse(
      $,
      elt,
      lexeme,
    );
    lexeme.etymology = etymology;
    lexeme.translations = participleTranslation
      ? [...translations, participleTranslation]
      : translations;

    lexeme.pronunciations = this.pronunciationService.parse(
      $,
      elt,
      macronizedWord,
    );

    const rawForms = await this.partOfSpeechService.parseForms({
      $,
      elt,
      lexeme,
      pos: partOfSpeech,
      principalParts,
    });
    lexeme.forms = this.formsBuilderService.buildFormsForPartOfSpeech(
      partOfSpeech,
      rawForms,
      lexeme,
    );
  }

  /**
   * Parses and normalizes inputs for lexeme parsing and persistence.
   */
  private normalize(str: string): string {
    return str
      .normalize("NFD")
      .replaceAll(/[\u0300-\u036F]/gu, "")
      .toLowerCase()
      .trim();
  }

  /**
   * Parses and normalizes inputs for lexeme parsing and persistence.
   */
  private async parseLexemeFromElement(args: {
    $: cheerio.CheerioAPI;
    elt: AnyNode;
    index: number;
    word: string;
  }): Promise<Lexeme | null> {
    const { $, elt, index, word } = args;
    const partOfSpeech = this.partOfSpeechService.getPartOfSpeech($, elt);

    if (!validPOS.has(partOfSpeech)) {
      if (!skipPOS.has(partOfSpeech)) {
        this.logger.debug("🏷️ Skipping unsupported part of speech", undefined, {
          partOfSpeech,
          word,
        });
      }
      return null;
    }

    const firstPrincipalPartName =
      this.partOfSpeechService.getFirstPrincipalPartName(partOfSpeech);
    if (firstPrincipalPartName === undefined) {
      this.logger.debug(
        "🏷️ Skipping word without a principal-part name",
        undefined,
        { partOfSpeech, word },
      );
      return null;
    }

    const lexeme = this.buildLexeme(word, index, partOfSpeech);

    try {
      await this.enrichLexeme({
        $,
        elt,
        firstPrincipalPartName,
        lexeme,
        partOfSpeech,
      });
      return lexeme;
    } catch (error) {
      this.logger.warn("🧩 Failed parsing lexeme", undefined, {
        disambiguator: lexeme.disambiguator,
        lemma: lexeme.lemma,
        reason: String(error),
      });
      return null;
    }
  }

  // 🌎 Public Methods

  /**
   * Persists generated output for lexeme parsing and persistence.
   */
  private async saveInflection(
    lexeme: Lexeme,
    savedLexeme: Lexeme,
    manager?: EntityManager,
  ): Promise<void> {
    if (!lexeme.inflection) return;
    if (savedLexeme.inflection) {
      // A page that changes the kind of inflection cannot take over its id: that row is another subclass.
      if (
        savedLexeme.inflection.constructor === lexeme.inflection.constructor
      ) {
        lexeme.inflection.id = savedLexeme.inflection.id;
      } else {
        await (manager
          ? manager.remove(savedLexeme.inflection)
          : savedLexeme.inflection.remove());
      }
    }
    lexeme.inflection.lexeme = savedLexeme;
    await (manager
      ? manager.save(lexeme.inflection)
      : lexeme.inflection.save());
    savedLexeme.inflection = lexeme.inflection;
  }

  /**
   * Persists generated output for lexeme parsing and persistence.
   */
  private async saveLexemeRelations(
    lexeme: Lexeme,
    savedLexeme: Lexeme,
    manager?: EntityManager,
  ): Promise<void> {
    await this.saveInflection(lexeme, savedLexeme, manager);

    await this.principalPartsService.ingestLexemePrincipalParts(
      savedLexeme,
      lexeme.principalParts,
      manager,
    );

    if (lexeme.pronunciations !== undefined && lexeme.pronunciations !== null) {
      await this.pronunciationService.ingestLexemePronunciations(
        savedLexeme,
        lexeme.pronunciations,
        manager,
      );
    }

    await this.saveTranslations(lexeme, savedLexeme, manager);

    await this.wordsService.unlinkLexemeWords(savedLexeme, manager);
    await this.formsService.ingestLexemeForms(
      lexeme.forms,
      savedLexeme,
      manager,
    );

    await this.wordsService.ingestLexemeWords(savedLexeme, manager);
  }

  /**
   * Persists generated output for lexeme parsing and persistence.
   */
  private async saveTranslations(
    lexeme: Lexeme,
    savedLexeme: Lexeme,
    manager?: EntityManager,
  ): Promise<void> {
    if (lexeme.translations !== undefined && lexeme.translations !== null) {
      const preparedTranslations =
        this.translationsService.prepareTranslationsForSave(
          savedLexeme,
          lexeme.translations,
        );
      savedLexeme.translations = preparedTranslations;
      await (manager?.getRepository(Lexeme) ?? this.lexemeRepository).save(
        savedLexeme,
      );
    }
  }

  /**
   * Returns whether at least one lexeme row already exists for the normalized lemma.
   */
  async existsByLemma(lemma: string): Promise<boolean> {
    const count = await this.lexemeRepository
      .createQueryBuilder("lexeme")
      .where("lexeme.lemma = :lemma", { lemma })
      .getCount();
    return count > 0;
  }

  /**
   * Reloads a saved lexeme by `(lemma, disambiguator)` with all related ingestion entities.
   */
  async fetchSavedLexeme(
    lemma: string,
    disambiguator: number,
    manager?: EntityManager,
  ): Promise<Lexeme | null> {
    return (manager?.getRepository(Lexeme) ?? this.lexemeRepository).findOne({
      relations: {
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { disambiguator, lemma },
    });
  }

  /**
   * Finds all lexeme variants for a lemma and eagerly loads translation rows.
   */
  async findLexemesByLemmaWithTranslations(
    lemma: string,
    manager?: EntityManager,
  ): Promise<Lexeme[]> {
    return (manager?.getRepository(Lexeme) ?? this.lexemeRepository)
      .createQueryBuilder("lexeme")
      .leftJoinAndSelect("lexeme.translations", "translations")
      .where("lexeme.lemma = :lemma", { lemma })
      .getMany();
  }

  /**
   * Parses one Wiktionary page into lexemes by iterating `p:has(strong.Latn.headword)`
   * sections and enriching each accepted part of speech, numbering them from the offset.
   */
  async parseLexemes(
    wiktionaryPage: Pick<WiktionaryPage, "html" | "word">,
    disambiguatorOffset = 0,
  ): Promise<Lexeme[]> {
    if (!wiktionaryPage.html) return [];

    const $ = cheerio.load(wiktionaryPage.html);
    // Wiktionary wraps the headword, gender and principal parts in a span, which hid them from every parser below.
    $("span.headword-line").each((_, line) => {
      $(line).replaceWith($(line).contents());
    });
    const word = this.normalize(wiktionaryPage.word);
    const lexemes: Lexeme[] = [];

    const lemmaElements = $("p:has(strong.Latn.headword)").toArray();

    if (lemmaElements.length === 0) {
      this.logger.warn("🔤 Missing lemmas for word", undefined, {
        word: wiktionaryPage.word,
      });
      return [];
    }

    for (const [index, elt] of lemmaElements.entries()) {
      const lexeme = await this.parseLexemeFromElement({
        $,
        elt,
        index: index + disambiguatorOffset,
        word,
      });
      if (lexeme) lexemes.push(lexeme);
    }

    return lexemes;
  }

  /**
   * Upserts a parsed lexeme row, then persists related inflection, forms, pronunciations,
   * principal parts, translations, and derived words.
   */
  async saveParsedLexeme(
    lexeme: Lexeme,
    manager?: EntityManager,
  ): Promise<Lexeme | null> {
    await this.upsertLexeme(lexeme, manager);
    const savedLexeme = await this.fetchSavedLexeme(
      lexeme.lemma,
      lexeme.disambiguator,
      manager,
    );
    if (!savedLexeme) return null;

    // An upsert that changes nothing returns no id, and the parsed relations point here.
    lexeme.id = savedLexeme.id;
    await this.saveLexemeRelations(lexeme, savedLexeme, manager);

    this.logger.debug("🔑 Upserted lexeme", undefined, {
      disambiguator: lexeme.disambiguator,
      lemma: lexeme.lemma,
    });
    return savedLexeme;
  }

  /** Runs `work` in one database transaction, committing only if it returns. */
  async transaction(
    work: (manager: EntityManager) => Promise<void>,
  ): Promise<void> {
    await this.lexemeRepository.manager.transaction(work);
  }

  /**
   * Writes the base lexeme row with ingestion attribution metadata.
   */
  async upsertLexeme(lexeme: Lexeme, manager?: EntityManager): Promise<void> {
    lexeme.createdBy = LEXICO_INGESTION_BY_ID;
    lexeme.updatedBy = LEXICO_INGESTION_BY_ID;
    await (manager?.getRepository(Lexeme) ?? this.lexemeRepository).upsert(
      lexeme,
      {
        conflictPaths: ["lemma", "disambiguator"],
        skipUpdateIfNoValuesChanged: true,
      },
    );
  }
}
