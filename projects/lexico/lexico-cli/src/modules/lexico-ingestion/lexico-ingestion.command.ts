import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../ingestion-run/ingestion-run.service";
import { LibraryCommand } from "../library/library.command";
import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "../library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command";
import { EpigraphikDatenbankClaussSlabyCommand } from "../library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command";
import { LatinLibraryCommand } from "../library/modules/latin-library/latin-library.command";
import { LIBRARY_SOURCES } from "../library/modules/library-sources/library-sources.constants";
import { PerseusCommand } from "../library/modules/perseus/perseus.command";

import { DictionaryCommand } from "./modules/dictionary/dictionary.command";
import { LexemeFrequencyService } from "./modules/lexeme-frequency/lexeme-frequency.service";
import { LiteratureCommand } from "./modules/literature/literature.command";
import { WiktionaryCommand } from "./modules/wiktionary/wiktionary.command";

import type {
  LexicoIngestionCommandOptions,
  LexicoIngestionStage,
} from "./lexico-ingestion.types";

/**
 * Root CLI pipeline command: runs every ingestion stage in order, but those a
 * flag turns off. It asks nothing and goes past a stage that fails, so it can be
 * left alone.
 */
@Command({
  description: "Run the lexico-ingestion command",
  name: "lexico-ingestion",
})
@Injectable()
export class LexicoIngestionCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly ingestionRunService: IngestionRunService,
    private readonly logger: LoggerService,
    private readonly corpusScriptorumEcclesiasticorumLatinorumCommand: CorpusScriptorumEcclesiasticorumLatinorumCommand,
    private readonly dictionaryCommand: DictionaryCommand,
    private readonly epigraphikDatenbankClaussSlabyCommand: EpigraphikDatenbankClaussSlabyCommand,
    private readonly latinLibraryCommand: LatinLibraryCommand,
    private readonly lexemeFrequencyService: LexemeFrequencyService,
    private readonly libraryCommand: LibraryCommand,
    private readonly literatureCommand: LiteratureCommand,
    private readonly perseusCommand: PerseusCommand,
    private readonly wiktionaryCommand: WiktionaryCommand,
  ) {
    super();
    this.logger.setContext(LexicoIngestionCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fails the run once its stages are done.
   *
   * @throws Naming each failure.
   */
  private assertNoFailures(failures: string[]): void {
    if (failures.length > 0) {
      throw new Error(`Failed ingestion stages: ${failures.join(", ")}`);
    }
  }

  /** The stages in order, each resolving to what it went past, if anything. */
  private buildStages(
    options: LexicoIngestionCommandOptions,
  ): LexicoIngestionStage[] {
    return [
      {
        isEnabled: options.wikipedia ?? true,
        message: "🌐 Ingesting Wikipedia (Wiktionary) pages",
        name: "wikipedia",
        run: async () => {
          await this.wiktionaryCommand.run();
          return [];
        },
      },
      {
        isEnabled: options.dictionary ?? true,
        message: "📖 Processing dictionary lexemes",
        name: "dictionary",
        run: async () => {
          await this.dictionaryCommand.ingestAll();
          await this.lexemeFrequencyService.refresh();
          return [];
        },
      },
      {
        isEnabled: options.librarySources ?? true,
        message: "📥 Downloading library sources",
        name: "library-sources",
        run: async () => this.downloadLibrarySources(),
      },
      {
        isEnabled: options.library ?? true,
        message: "📝 Parsing library into markdown",
        name: "library",
        run: async () => this.libraryCommand.loadSources({ all: true }),
      },
      {
        isEnabled: options.literature ?? true,
        message: "📜 Ingesting literature texts",
        name: "literature",
        run: async () => {
          await this.literatureCommand.run([], { all: true });
          return [];
        },
      },
    ];
  }

  /**
   * Runs every source command, so one refused site never costs the others.
   *
   * @returns The names of the sources that failed.
   */
  private async downloadLibrarySources(): Promise<string[]> {
    const commands = [
      { command: this.perseusCommand, source: LIBRARY_SOURCES.perseus },
      {
        command: this.latinLibraryCommand,
        source: LIBRARY_SOURCES.latinLibrary,
      },
      {
        command: this.corpusScriptorumEcclesiasticorumLatinorumCommand,
        source: LIBRARY_SOURCES.csel,
      },
      {
        command: this.epigraphikDatenbankClaussSlabyCommand,
        source: LIBRARY_SOURCES.edcs,
      },
    ];
    const failed: string[] = [];
    for (const { command, source } of commands) {
      try {
        await command.run();
      } catch (error: unknown) {
        this.logger.error(
          "📥 Failed downloading a library source",
          this.ingestionRunService.describeError(error),
          { source },
        );
        failed.push(source);
      }
    }
    return failed;
  }

  /**
   * Runs the enabled stages, going past one that fails: later stages still add
   * what they can from the rows already stored.
   *
   * @returns What failed, as the error at the end names it.
   */
  private async runStages(stages: LexicoIngestionStage[]): Promise<string[]> {
    const failures: string[] = [];
    const enabled = stages.filter(({ isEnabled }) => isEnabled);
    for (const [index, { message, name, run }] of enabled.entries()) {
      this.logger.info(message, undefined, { step: index + 1 });
      try {
        const sources = await run();
        if (sources.length > 0)
          failures.push(`${name} (${sources.join(", ")})`);
      } catch (error: unknown) {
        this.logger.error(
          "🚧 Failed running a stage",
          this.ingestionRunService.describeError(error),
          { stage: name },
        );
        failures.push(name);
      }
    }
    return failures;
  }

  // 🌎 Public Methods

  /**
   * Parses `--dictionary` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Run the dictionary stage; on unless given false",
    flags: "--dictionary [boolean]",
  })
  parseDictionary(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Parses `--library` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Run the library stage; on unless given false",
    flags: "--library [boolean]",
  })
  parseLibrary(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Parses `--library-sources` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Run the library sources stage; on unless given false",
    flags: "--library-sources [boolean]",
  })
  parseLibrarySources(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Parses `--literature` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Run the literature stage; on unless given false",
    flags: "--literature [boolean]",
  })
  parseLiterature(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Parses `--wikipedia` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Run the Wikipedia (Wiktionary) stage; on unless given false",
    flags: "--wikipedia [boolean]",
  })
  parseWikipedia(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Runs every stage but those turned off.
   *
   * @throws After the last stage, naming each stage and source that failed.
   */
  async run(
    _passedParameters: string[],
    options: LexicoIngestionCommandOptions,
  ): Promise<void> {
    this.logger.info("🚀 Starting full ingestion pipeline");
    this.logger.info("⚙️ Parsed command options", undefined, { options });
    const startTime = performance.now();

    const failures = await this.runStages(this.buildStages(options));
    this.assertNoFailures(failures);

    const endTime = performance.now();
    const durationSeconds = ((endTime - startTime) / 1000).toFixed(2);
    this.logger.info("🎉 Completed the full ingestion pipeline", undefined, {
      durationSeconds,
    });
  }
}
