import { existsSync, mkdirSync } from "node:fs";
import * as fs from "node:fs/promises";
import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IngestionOptionsService } from "../lexico-ingestion/modules/ingestion-options/ingestion-options.service";

import { LIBRARY_PROVIDERS_TOKEN } from "./library.constants";
import { LibraryTextsService } from "./modules/library-texts/library-texts.service";

import type { CommandOptionChoice } from "../lexico-ingestion/lexico-ingestion.types";
import type {
  LibraryCommandOptions,
  LibrarySourceProvider,
  LoadedLibrary,
} from "./library.types";
import type { LibrarySourceRange } from "./modules/library-sources/library-sources.types";

/**
 * Runs configured library source providers and stores their texts in
 * `library_texts`.
 */
@Command({
  description: "Run the library command",
  name: "library",
})
@Injectable()
export class LibraryCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(LIBRARY_PROVIDERS_TOKEN)
    private readonly providers: LibrarySourceProvider[],
    @Inject(IngestionOptionsService)
    private readonly optionsService: IngestionOptionsService,
    private readonly libraryTextsService: LibraryTextsService,
  ) {
    super();
    this.logger.setContext(LibraryCommand.name);

    const outputDirectory = path.join(process.cwd(), "output");
    if (!existsSync(outputDirectory))
      mkdirSync(outputDirectory, { recursive: true });
    this.logFilePath = path.join(
      outputDirectory,
      `library-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.log`,
    );
  }

  // 🔐 Private Fields

  private readonly logFilePath: string;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds structured data used during library provider orchestration.
   */
  private buildIngestParameters(
    author: string | undefined,
    providerName: string | undefined,
    text: string | undefined,
  ): {
    filteredProviders: LibrarySourceProvider[];
    ingestOptions: { author?: string; text?: string };
  } {
    const filteredProviders = providerName
      ? this.providers.filter((p) => p.name === providerName)
      : this.providers;
    const ingestOptions: { author?: string; text?: string } = {};
    if (author) ingestOptions.author = author;
    if (text) ingestOptions.text = text;
    return { filteredProviders, ingestOptions };
  }

  /**
   * The authors of the stored texts, of one source when given.
   */
  private async getAuthorChoices(
    provider?: string,
  ): Promise<CommandOptionChoice[]> {
    const keys = await this.libraryTextsService.listPaths(provider);
    const authors = [...new Set(keys.map((key) => key.author))].toSorted();
    return authors.map((a) => ({ title: a, value: a }));
  }

  /**
   * Resolves derived values needed by library provider orchestration.
   */
  private getProviderChoices(): CommandOptionChoice[] {
    const providers = this.providers.map((p) => p.name).toSorted();
    return providers.map((p) => ({ title: p, value: p }));
  }

  /**
   * The stored texts as `<author>/<path>`, of one source and author when given.
   */
  private async getTextChoices(
    provider?: string,
    authorSlug?: string,
  ): Promise<CommandOptionChoice[]> {
    const keys = await this.libraryTextsService.listPaths(provider);
    const filtered = authorSlug
      ? keys.filter((key) => key.author === authorSlug)
      : keys;
    const texts = [
      ...new Set(filtered.map((key) => `${key.author}/${key.path}`)),
    ].toSorted();
    return texts.map((t) => ({ title: t, value: t }));
  }

  /**
   * Resolves provider, author, and text filters. A given provider must be configured; an author or text is taken as given.
   */
  private async parseIngestOptions(options: LibraryCommandOptions): Promise<{
    author: string | undefined;
    providerName: string | undefined;
    text: string | undefined;
  }> {
    const providerChoices = this.getProviderChoices();
    const providerText = this.optionsService.getOptionText(options.provider);
    const providerName = providerText
      ? this.optionsService.requireChoice(
          providerText,
          providerChoices,
          `Provider "${providerText}" not found.`,
        )
      : await this.optionsService.selectChoice({
          choices: providerChoices,
          message: "Select the provider",
          noSelectionTitle: "All",
        });
    const author =
      this.optionsService.getOptionText(options.author) ??
      (await this.selectStored("Select the author", async () =>
        this.getAuthorChoices(providerName),
      ));
    const text =
      this.optionsService.getOptionText(options.text) ??
      (await this.selectStored("Select the text", async () =>
        this.getTextChoices(providerName, author),
      ));
    return { author, providerName, text };
  }

  /**
   * Loads one source, then stores what it loaded. A source that fails to load
   * stores and removes nothing; a failed save stops the run.
   *
   * @returns Whether it failed to load.
   */
  private async processProvider(args: {
    current: number;
    ingestOptions: { author?: string; text?: string };
    provider: LibrarySourceProvider;
    range: LibrarySourceRange;
    total: number;
  }): Promise<boolean> {
    const { current, ingestOptions, provider, range, total } = args;
    const providerName = provider.name;
    this.logger.info("🏛️ Starting ingestion for provider", undefined, {
      providerName,
    });
    const library: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };
    try {
      await provider.ingest(library, ingestOptions);
    } catch (error: unknown) {
      const { logLine } = this.logger.buildErrorLogEntry(provider.name, error);
      this.logger.error(
        "🔌 Failed running provider",
        error instanceof Error ? error.stack : undefined,
        { providerName },
      );
      await fs.appendFile(this.logFilePath, logLine);
      return true;
    }
    await this.libraryTextsService.replace({
      ...library,
      options: ingestOptions,
      range,
      source: providerName,
    });

    this.logger.info("🏛️ Completed ingestion for provider", undefined, {
      current,
      percent: Number(((current / total) * 100).toFixed(2)),
      providerName,
      total,
    });
    return false;
  }

  /**
   * Asks for one of the stored choices, listing them only for a terminal.
   */
  private async selectStored(
    message: string,
    listChoices: () => Promise<CommandOptionChoice[]>,
  ): Promise<string | undefined> {
    if (!this.optionsService.isInteractiveTerminal()) return undefined;
    return this.optionsService.selectChoice({
      choices: await listChoices(),
      message,
      noSelectionTitle: "All",
    });
  }

  // 🌎 Public Methods

  /**
   * Loads and stores each chosen source, going past one that fails to load.
   *
   * @returns The names of the sources that failed to load.
   */
  public async loadSources(options: LibraryCommandOptions): Promise<string[]> {
    this.logger.info("📚 Starting library ingestion");
    this.logger.info("⚙️ Parsed command options", undefined, { options });
    const startTime = performance.now();

    const { author, providerName, text } =
      await this.parseIngestOptions(options);

    const { filteredProviders, ingestOptions } = this.buildIngestParameters(
      author,
      providerName,
      text,
    );
    const range: LibrarySourceRange = {
      ...(options.end ? { end: options.end } : {}),
      ...(options.start ? { start: options.start } : {}),
    };
    // In byte order of name, as positions are.
    const sources = filteredProviders
      .filter((p) => this.libraryTextsService.coversSource(p.name, range))
      .toSorted((left, right) => (left.name < right.name ? -1 : 1));
    const failed: string[] = [];
    for (const [index, provider] of sources.entries()) {
      const isFailed = await this.processProvider({
        current: index + 1,
        ingestOptions,
        provider,
        range,
        total: sources.length,
      });
      if (isFailed) failed.push(provider.name);
    }

    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    this.logger.info("📚 Ingested library", undefined, {
      durationSeconds: duration,
    });
    return failed;
  }

  /**
   * Passes the `--author` text through to `run`, which takes it as-is since
   * the author may not be downloaded yet.
   */
  @Option({
    description: "The author to ingest (omit to pick one, or all)",
    flags: "-a, --author [author]",
  })
  parseAuthor(author: string): string {
    return author;
  }

  /** Bounds the load after this position, both ends included. */
  @Option({
    description: "The last <source>/<author>/<path> to store",
    flags: "--end <path>",
  })
  parseEnd(end: string): string {
    return end;
  }

  /**
   * Passes the `--provider` text through to `run`, which validates it against
   * the configured providers.
   */
  @Option({
    description: "The provider to ingest from (omit to pick one, or all)",
    flags: "-p, --provider [provider]",
  })
  parseProvider(provider: string): string {
    return provider;
  }

  /** Bounds the load before this position, so a stopped run resumes. */
  @Option({
    description: "The first <source>/<author>/<path> to store",
    flags: "--start <path>",
  })
  parseStart(start: string): string {
    return start;
  }

  /**
   * Passes the `--text` text through to `run`, which takes it as-is since the
   * text may not be downloaded yet.
   */
  @Option({
    description: "The specific text to ingest (omit to pick one, or all)",
    flags: "-t, --text [text]",
  })
  parseText(text: string): string {
    return text;
  }

  /**
   * Orchestrates provider execution with optional author/text scoping and progress logging.
   *
   * @throws After every source, naming those that failed to load.
   */
  async run(
    _arguments: string[],
    options: LibraryCommandOptions,
  ): Promise<void> {
    const failed = await this.loadSources(options);
    if (failed.length > 0) {
      throw new Error(
        `Failed loading the library sources: ${failed.join(", ")}`,
      );
    }
  }
}
