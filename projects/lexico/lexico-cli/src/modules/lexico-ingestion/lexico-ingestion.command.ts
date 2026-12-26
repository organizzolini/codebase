import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";
import prompts from "prompts";

import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../ingestion-run/ingestion-run.service";
import { LibraryCommand } from "../library/library.command";
import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "../library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command";
import { EpigraphikDatenbankClaussSlabyCommand } from "../library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command";
import { LatinLibraryCommand } from "../library/modules/latin-library/latin-library.command";
import { LIBRARY_SOURCES } from "../library/modules/library-sources/library-sources.constants";
import { PerseusCommand } from "../library/modules/perseus/perseus.command";

import { DictionaryCommand } from "./modules/dictionary/dictionary.command";
import { IngestionOptionsService } from "./modules/ingestion-options/ingestion-options.service";
import { LexemeFrequencyService } from "./modules/lexeme-frequency/lexeme-frequency.service";
import { LiteratureCommand } from "./modules/literature/literature.command";
import { WiktionaryCommand } from "./modules/wiktionary/wiktionary.command";

import type { LexicoIngestionCommandOptions } from "./lexico-ingestion.types";

/**
 * Root CLI pipeline command that prompts for missing stage flags and runs the
 * selected ingestion stages in sequence.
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
    @Inject(IngestionOptionsService)
    private readonly optionsService: IngestionOptionsService,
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
   * @throws Naming the library sources that failed to download.
   */
  private assertNoFailedSources(downloads: string[], loads: string[]): void {
    const failures = [
      { names: downloads, step: "downloading" },
      { names: loads, step: "loading" },
    ]
      .filter(({ names }) => names.length > 0)
      .map(
        ({ names, step }) => `${step} the library sources: ${names.join(", ")}`,
      );
    if (failures.length > 0) {
      throw new Error(`Failed ${failures.join("; failed ")}`);
    }
  }

  /**
   * Processes one workflow step for root ingestion pipeline execution.
   */
  private async executeStages(
    options: LexicoIngestionCommandOptions,
  ): Promise<void> {
    let step = 1;

    if (options.wikipedia) {
      this.logger.info("🌐 Ingesting Wikipedia (Wiktionary) pages", undefined, {
        step: step++,
      });
      await this.wiktionaryCommand.run();
    }

    if (options.dictionary) {
      this.logger.info("📖 Processing dictionary lexemes", undefined, {
        step: step++,
      });
      await this.dictionaryCommand.ingestAll();
      await this.lexemeFrequencyService.refresh();
    }

    const failedSources = options.librarySources
      ? await this.runLibrarySourcesStage(step++)
      : [];

    if (options.library) {
      this.logger.info("📝 Parsing library into markdown", undefined, {
        step: step++,
      });
    }
    const failedLoads = options.library
      ? await this.libraryCommand.loadSources({})
      : [];

    if (options.literature) {
      this.logger.info("📜 Ingesting literature texts", undefined, { step });
      await this.literatureCommand.run([], {});
    }

    this.assertNoFailedSources(failedSources, failedLoads);
  }

  /**
   * Prompts for missing CLI options used by root ingestion pipeline execution.
   */
  private async promptForMissingOptions(
    options: LexicoIngestionCommandOptions,
  ): Promise<void> {
    const flags: [flag: string, value: boolean | undefined][] = [
      ["--wikipedia", options.wikipedia],
      ["--dictionary", options.dictionary],
      ["--library-sources", options.librarySources],
      ["--library", options.library],
      ["--literature", options.literature],
    ];
    this.optionsService.requireTerminal(
      flags.flatMap(([flag, value]) => (value === undefined ? [flag] : [])),
    );
    options.wikipedia = await this.promptOption(
      options.wikipedia,
      "Run the Wikipedia (Wiktionary) stage?",
      "wikipedia",
    );
    options.dictionary = await this.promptOption(
      options.dictionary,
      "Run the dictionary stage?",
      "dictionary",
    );
    options.librarySources = await this.promptOption(
      options.librarySources,
      "Run the library sources stage?",
      "librarySources",
    );
    options.library = await this.promptOption(
      options.library,
      "Run the library stage?",
      "library",
    );
    options.literature = await this.promptOption(
      options.literature,
      "Run the literature stage?",
      "literature",
    );
  }

  // 🌎 Public Methods

  /**
   * Prompts for missing CLI options used by root ingestion pipeline execution.
   */
  private async promptOption(
    currentValue: boolean | undefined,
    message: string,
    name: string,
  ): Promise<boolean> {
    if (currentValue !== undefined) return currentValue;
    const response = await prompts({
      initial: true,
      message,
      name,
      type: "confirm",
    });
    return response[name] as boolean;
  }

  /**
   * Runs every source command, so one refused site never costs the others.
   *
   * @returns The names of the sources that failed.
   */
  private async runLibrarySourcesStage(step: number): Promise<string[]> {
    this.logger.info("📥 Downloading library sources", undefined, { step });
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
   * Parses `--dictionary` as a boolean toggle (`false`/`0` disable the stage).
   */
  @Option({
    description: "Activate/deactivate the dictionary stage",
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
    description: "Activate/deactivate the library stage",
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
    description: "Activate/deactivate the library sources stage",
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
    description: "Activate/deactivate the literature stage",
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
    description: "Activate/deactivate the Wikipedia (Wiktionary) stage",
    flags: "--wikipedia [boolean]",
  })
  parseWikipedia(value: string | undefined): boolean {
    if (value === undefined) return true;
    return value !== "false" && value !== "0";
  }

  /**
   * Executes the selected stage sequence after prompting for any unspecified toggles.
   */
  async run(
    _passedParameters: string[],
    options: LexicoIngestionCommandOptions,
  ): Promise<void> {
    await this.promptForMissingOptions(options);

    this.logger.info("🚀 Starting full ingestion pipeline");
    this.logger.info("⚙️ Parsed command options", undefined, { options });
    const startTime = performance.now();

    await this.executeStages(options);

    const endTime = performance.now();
    const durationSeconds = ((endTime - startTime) / 1000).toFixed(2);
    this.logger.info("🎉 Completed the full ingestion pipeline", undefined, {
      durationSeconds,
    });
  }
}
