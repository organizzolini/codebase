import fs from "node:fs";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { Lexeme, Translation, WiktionaryPage } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { LexemesService } from "../../../lexemes/lexemes.service";
import { TranslationsService } from "../../../lexemes/modules/translations/translations.service";
import { ManualService } from "../../../manual/manual.service";
import { IngestionOptionsService } from "../ingestion-options/ingestion-options.service";
import { LexemeFrequencyService } from "../lexeme-frequency/lexeme-frequency.service";

import { CAPITALIZED_TWIN_DISAMBIGUATOR_OFFSET } from "./dictionary.constants";
import { WORD_BATCH_SIZE } from "./modules/wiktionary-pages/wiktionary-pages.constants";
import { WiktionaryPagesService } from "./modules/wiktionary-pages/wiktionary-pages.service";

import type {
  CommandOptionChoice,
  CommandOptionValue,
} from "../../lexico-ingestion.types";
import type { DictionaryCommandOptions } from "./dictionary.types";

/**
 * Ingests stored Wiktionary pages into lexemes, resolves cross-translation references,
 * and applies manual dictionary corrections.
 */
@Command({
  description: "Run the dictionary command",
  name: "dictionary",
})
@Injectable()
export class DictionaryCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly lexemesService: LexemesService,
    private readonly translationsService: TranslationsService,
    private readonly manualService: ManualService,
    private readonly lexemeFrequencyService: LexemeFrequencyService,
    @Inject(IngestionOptionsService)
    private readonly optionsService: IngestionOptionsService,
    private readonly pagesService: WiktionaryPagesService,
  ) {
    super();
    this.logger.setContext(DictionaryCommand.name);

    const outputDirectory = path.join(process.cwd(), "output");
    if (!fs.existsSync(outputDirectory))
      fs.mkdirSync(outputDirectory, { recursive: true });
    this.errorLogFilePath = path.join(
      outputDirectory,
      `dictionary-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.log`,
    );
  }

  // 🔐 Private Fields

  private readonly errorLogFilePath: string;
  /** Page titles this run has finished ingesting. */
  private readonly ingestedWords = new Set<string>();
  private readonly inProgressWords = new Set<string>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Finds the page of a word as written, or else without its macrons. */
  private async findPage(word: string): Promise<null | WiktionaryPage> {
    const page = await this.pagesService.findPage(word);
    const plain = word.normalize("NFD").replaceAll(/[\u0300-\u036F]/gu, "");
    if (page || plain === word) return page;
    return this.pagesService.findPage(plain);
  }

  /** A capitalized page shares its lemma with its lowercase twin, so its lexemes number above the twin's. */
  private async getDisambiguatorOffset(word: string): Promise<number> {
    const lowercase = this.normalize(word);
    const hasTwin =
      word !== lowercase && (await this.pagesService.hasPage(lowercase));
    return hasTwin ? CAPITALIZED_TWIN_DISAMBIGUATOR_OFFSET : 0;
  }

  /** Every stored word from `start` on, for a prompt to offer. */
  private async getWordChoices(start?: string): Promise<CommandOptionChoice[]> {
    const words = await this.pagesService.findWords({ start });
    return words.map((word) => ({ title: word, value: word }));
  }

  /**
   * Ingests a referenced word once per run. A stored lexeme may be half saved, so only
   * a word without a page, such as a manual entry, is trusted as it stands.
   */
  private async ingestReferencedWord(word: string): Promise<void> {
    const page = await this.findPage(word);
    if (!page) {
      // Throws for the missing page unless a lexeme stands in for it.
      if (!(await this.lexemesService.existsByLemma(word))) {
        await this.ingestLexeme(word);
      }
      return;
    }
    if (this.inProgressWords.has(page.word)) return;
    if (this.ingestedWords.has(page.word)) return;
    await this.ingestLexeme(page.word, page);
  }

  /**
   * Handles an internal workflow step for dictionary ingestion.
   */
  private async ingestTranslationReference(
    translation: Translation,
  ): Promise<void> {
    const matches = [...translation.data.matchAll(/\{\*(.+?)\*\}/g)];
    if (matches.length === 0) {
      this.logger.warn(`🔗 Missing reference in translation`, undefined, {
        translation: translation.data,
      });
      return;
    }

    const newTranslations: Translation[] = [];

    for (const match of matches) {
      await this.processTranslationMatch(match, translation, newTranslations);
    }

    if (newTranslations.length > 0) {
      await this.translationsService.saveTranslations(newTranslations);
    }

    translation.data = translation.data.replaceAll(/\{\*(.+?)\*\}/g, "").trim();
    await this.translationsService.saveTranslations([translation]);
  }

  /**
   * Parses and normalizes inputs for dictionary ingestion.
   */
  private normalize(str: string): string {
    return str
      .normalize("NFD")
      .replaceAll(/[\u0300-\u036F]/gu, "")
      .toLowerCase()
      .trim();
  }

  /**
   * Processes one workflow step for dictionary ingestion.
   */
  private async processTranslationMatch(
    match: RegExpMatchArray,
    translation: Translation,
    newTranslations: Translation[],
  ): Promise<void> {
    let reference = match[1] ?? "";
    if (/\(.*\)/.test(reference)) reference = reference.replace(/ ?\(.*\)/, "");

    const lexemes =
      await this.lexemesService.findLexemesByLemmaWithTranslations(
        this.normalize(reference),
      );

    const lexeme =
      lexemes.find(
        (lexemeEntry) =>
          lexemeEntry.partOfSpeech === translation.lexeme.partOfSpeech,
      ) ?? lexemes[0];

    if (!lexeme) {
      this.logger.warn("🔑 Missing lexeme for reference", undefined, {
        reference,
      });
      return;
    }

    const mapped = (lexeme.translations ?? []).map(
      (t) => new Translation(t.data, translation.lexeme),
    );
    newTranslations.push(...mapped);
  }

  /**
   * Processes one workflow step for dictionary ingestion.
   */
  private async processTranslationReferences(saved: Lexeme): Promise<void> {
    const referencedWords =
      this.translationsService.extractTranslationReferences(
        saved.translations ?? [],
      );
    for (const referenceWord of referencedWords) {
      await this.ingestReferencedWord(referenceWord);
    }

    const translations =
      await this.translationsService.findTranslationsWithReferences(saved.id);
    for (const translation of translations) {
      await this.ingestTranslationReference(translation);
    }
  }

  /**
   * Processes one workflow step for dictionary ingestion.
   */
  private async processWord(
    word: string,
    current: number,
    total: number,
  ): Promise<void> {
    this.logger.info("📍 Reached position", undefined, { position: word });
    try {
      await this.ingestLexeme(word, undefined, { current, total });
    } catch (error: unknown) {
      const { logLine } = this.logger.buildErrorLogEntry(word, error);
      this.logger.error("📄 Failed processing page", undefined, { word });
      fs.appendFileSync(this.errorLogFilePath, logLine);
    }
  }

  // 🌎 Public Methods

  /**
   * Resolves the end bound: given text stands as it is; a bare flag prompts; otherwise no bound.
   */
  private async resolveEnd(
    end: CommandOptionValue,
    start: string | undefined,
  ): Promise<string | undefined> {
    const text = this.optionsService.getOptionText(end);
    if (text) return text;
    if (end !== true) return undefined;

    return this.optionsService.selectChoice({
      choices: await this.getWordChoices(start),
      message: "Select the ending word",
      noSelectionTitle: "None",
    });
  }

  /**
   * Resolves the start bound: given text stands as it is; a bare flag prompts; otherwise no bound.
   */
  private async resolveStart(
    start: CommandOptionValue,
  ): Promise<string | undefined> {
    const text = this.optionsService.getOptionText(start);
    if (text) return text;
    if (start !== true) return undefined;

    return this.optionsService.selectChoice({
      choices: await this.getWordChoices(),
      message: "Select the starting word",
      noSelectionTitle: "None",
    });
  }

  /**
   * Ingests every stored page from `start` to `end`, both included, loading one page at a time.
   */
  async ingestAll(start?: string, end?: string): Promise<void> {
    const total = await this.pagesService.countWords({ end, start });
    if (total === 0) {
      this.logger.warn("📄 Missing wiktionary pages", undefined, {
        end,
        hint: "Run the wiktionary command first",
        start,
      });
      return;
    }

    this.logger.info("📖 Processing lexemes", undefined, { count: total });
    this.ingestedWords.clear();

    let current = 0;
    let words: string[] = [];
    do {
      words = await this.pagesService.findWords({
        after: words.at(-1),
        end,
        limit: WORD_BATCH_SIZE,
        start,
      });
      for (const word of words) {
        current++;
        await this.processWord(word, current, total);
      }
    } while (words.length === WORD_BATCH_SIZE);

    this.logger.info("📖 Ingested dictionary");
  }

  /**
   * Ingests one lemma by parsing its Wiktionary HTML into lexemes, saving relations,
   * and recursively resolving `*reference*` translations.
   */
  async ingestLexeme(
    word: string,
    wiktionaryPage?: WiktionaryPage,
    progress?: { current: number; total: number },
  ): Promise<void> {
    this.inProgressWords.add(word);
    try {
      const page = wiktionaryPage ?? (await this.findPage(word));
      if (!page) throw new Error(`Missing wiktionary page for word: ${word}`);

      if (!page.html) {
        throw new Error(`Missing HTML in the page for word: ${word}`);
      }

      const progressData = progress
        ? {
            current: progress.current,
            percent: Number(
              ((progress.current / progress.total) * 100).toFixed(2),
            ),
            total: progress.total,
          }
        : {};

      this.logger.info("📝 Ingesting lexeme", undefined, {
        word,
        ...progressData,
      });
      const parsedLexemes = await this.lexemesService.parseLexemes(
        page,
        await this.getDisambiguatorOffset(word),
      );
      for (const lexeme of parsedLexemes) {
        const saved = await this.lexemesService.saveParsedLexeme(lexeme);
        if (!saved) continue;

        await this.processTranslationReferences(saved);
      }
      this.ingestedWords.add(word);
      this.logger.info("📝 Ingested lexeme", undefined, {
        word,
        ...progressData,
      });
    } finally {
      this.inProgressWords.delete(word);
    }
  }

  /**
   * Passes the `--end` text through to `run`; commander never calls this for a
   * bare flag, which reaches `run` as `true` instead.
   */
  @Option({
    description: "The word to end ingestion at (bare flag: pick one)",
    flags: "-e, --end [word]",
  })
  parseEnd(end: string): string {
    return end;
  }

  /**
   * Passes the `--start` text through to `run`; commander never calls this for a
   * bare flag, which reaches `run` as `true` instead.
   */
  @Option({
    description: "The word to start ingestion from (bare flag: pick one)",
    flags: "-s, --start [word]",
  })
  parseStart(start: string): string {
    return start;
  }

  /**
   * Runs full dictionary ingestion for the selected word range, then applies manual entries.
   */
  async run(
    _arguments: string[],
    options: DictionaryCommandOptions,
  ): Promise<void> {
    this.logger.info("📖 Ingesting dictionary");
    this.logger.info("⚙️ Parsed command options", undefined, { options });
    const startTime = performance.now();

    const start = await this.resolveStart(options.start);
    const end = await this.resolveEnd(options.end, start);

    await this.ingestAll(start, end);
    await this.manualService.ingestManual();
    await this.lexemeFrequencyService.refresh();

    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    this.logger.info("📖 Ingested dictionary", undefined, {
      durationSeconds: duration,
    });
  }
}
