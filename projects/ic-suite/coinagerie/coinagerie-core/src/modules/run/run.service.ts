import path from "node:path";

import { ConfigurationService } from "@coinagerie/input";
import {
  ConfigurationPathRequiredError,
  InvalidConfigurationError,
  MalformedGlossaryError,
} from "@coinagerie/interface";
import {
  ComparisonService,
  DeliveryService,
  JsonService,
  MarkdownService,
} from "@coinagerie/output";
import { Injectable } from "@nestjs/common";

import { VocabularyService } from "../vocabulary/vocabulary.service";

import { CheckService } from "./check.service";
import { COLLECT_FORMATS } from "./run.constants";

import type {
  BatchArguments,
  BatchVerdict,
  CollectEntry,
  CollectMode,
  CollectOptions,
  CollectResult,
} from "./run.types";
import type { ResolvedCoinagerieConfiguration } from "@coinagerie/input";
import type { ConfigurationOverrides } from "@coinagerie/interface";

/**
 * The run: resolves the configuration, collects the vocabulary, then prints,
 * checks, or writes glossaries, for one project or many.
 *
 * Failures and notices come back as entries in the result, never as logs or
 * exit codes: the caller reports them and decides what a failure means.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly checkService: CheckService,
    private readonly comparisonService: ComparisonService,
    private readonly configurationService: ConfigurationService,
    private readonly deliveryService: DeliveryService,
    private readonly jsonService: JsonService,
    private readonly markdownService: MarkdownService,
    private readonly vocabularyService: VocabularyService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Collects the vocabulary. A fault in `exclude.words` or `fold`, which are configuration code, surfaces here, naming the file.
   */
  private async collectWords(
    configuration: ResolvedCoinagerieConfiguration,
  ): Promise<CollectResult | string[]> {
    try {
      return await this.vocabularyService.collect(configuration);
    } catch (error: unknown) {
      if (!(error instanceof InvalidConfigurationError)) {
        throw error;
      }

      return this.failed("🪙 Rejected the configuration", {
        reason: error.message,
      });
    }
  }

  /** Checks or writes, refusing a glossary that cannot be parsed. */
  private deliver(args: {
    configuration: ResolvedCoinagerieConfiguration;
    mode: "check" | "write";
    words: string[];
  }): CollectResult {
    if (args.configuration.outputs.length === 0) {
      return this.failed(`🪙 Found no glossary destination to ${args.mode}`, {
        configurationPath: args.configuration.configurationPath,
      });
    }

    try {
      const destinations = args.configuration.outputs;
      const { words } = args;

      return args.mode === "check"
        ? this.judged(this.deliveryService.check({ destinations, words }))
        : this.written(this.deliveryService.write({ destinations, words }));
    } catch (error: unknown) {
      if (!(error instanceof MalformedGlossaryError)) {
        throw error;
      }

      return this.failed("🪙 Refused a glossary it cannot parse", {
        reason: error.message,
      });
    }
  }

  /** A failed run that says why. */
  private failed(
    message: string,
    context: Record<string, unknown>,
  ): CollectResult {
    return {
      entries: [this.failure(message, context)],
      failed: true,
      printed: undefined,
    };
  }

  /** One entry reporting why the run failed. */
  private failure(
    message: string,
    context: Record<string, unknown>,
  ): CollectEntry {
    return { context, level: "error", message };
  }

  /** Judges a check: every destination that disagrees with the code fails the run. */
  private judged(
    differences: ReturnType<DeliveryService["check"]>,
  ): CollectResult {
    const disagreeing = differences.filter(
      ({ missing, stale }) => missing.length > 0 || stale.length > 0,
    );

    if (disagreeing.length === 0) {
      return this.succeeded([
        {
          context: undefined,
          level: "info",
          message: "✅ Found every glossary in step with the code",
        },
      ]);
    }

    return {
      entries: disagreeing.map(({ missing, path: file, stale }) =>
        this.failure("🪙 Found a glossary out of step with the code", {
          missing,
          path: file,
          stale,
        }),
      ),
      failed: true,
      printed: undefined,
    };
  }

  /** Reads the configuration, or reports why it could not be read. */
  private async loadConfiguration(
    options: CollectOptions,
    workingDirectory: string,
  ): Promise<CollectResult | ResolvedCoinagerieConfiguration> {
    if (options.config === undefined) {
      return this.failed("🪙 Rejected the command line", {
        reason: new ConfigurationPathRequiredError("--config").message,
      });
    }

    try {
      return await this.configurationService.loadConfiguration({
        configurationPath: options.config,
        overrides: this.overridesFrom(options),
        workingDirectory,
      });
    } catch (error: unknown) {
      return this.failed("🪙 Rejected the configuration", {
        reason: String(error),
      });
    }
  }

  /** The flags that override the configuration file, as the configuration reads them. */
  private overridesFrom(options: CollectOptions): ConfigurationOverrides {
    return {
      description: options.description,
      excludePaths: options.excludePaths,
      include: options.include,
      outputJson: options.outputJson,
      outputMarkdown: options.outputMarkdown,
    };
  }

  /**
   * The glossary for the vocabulary, every definition empty: the markdown
   * block, or the flat JSON object when `--format json` asks.
   */
  private print(words: string[], format: string | undefined): string {
    const glossary = this.comparisonService.reconcile(words, new Map());

    return format === "json"
      ? this.jsonService.render(glossary)
      : `${this.markdownService.render({ glossary })}\n`;
  }

  /** Why the flags cannot be run, or `undefined` when they can. */
  private rejectionOf(options: CollectOptions): string | undefined {
    if (options.check === true && options.write === true) {
      return "--check and --write cannot be combined";
    }

    if (
      options.format !== undefined &&
      !COLLECT_FORMATS.includes(options.format)
    ) {
      return `--format must be one of ${COLLECT_FORMATS.join(", ")}, not "${options.format}"`;
    }

    return undefined;
  }

  /** The mode the flags ask for. */
  private selectMode(options: CollectOptions): CollectMode {
    if (options.check === true) {
      return "check";
    }

    return options.write === true ? "write" : "print";
  }

  /** A run that did not fail, with what it has to say. */
  private succeeded(entries: readonly CollectEntry[]): CollectResult {
    return { entries, failed: false, printed: undefined };
  }

  /** A write, saying which files changed. */
  private written(
    results: ReturnType<DeliveryService["write"]>,
  ): CollectResult {
    return this.succeeded(
      results
        .filter((result) => result.written)
        .map(({ missing, path: file, stale }) => ({
          context: { added: missing, deleted: stale, path: file },
          level: "info",
          message: "🪙 Wrote the glossary",
        })),
    );
  }

  // 🌎 Public Methods

  /** Judges or rewrites each named project in turn, one verdict apiece. */
  public async batch(args: BatchArguments): Promise<BatchVerdict[]> {
    const verdicts: BatchVerdict[] = [];

    for (const directory of args.directories) {
      const verdict = await this.checkService.run({
        directory: path.resolve(args.workspaceRoot, directory),
        mode: args.mode,
        projectConfigurationPath: args.projectConfigurationPath,
        workspaceRoot: args.workspaceRoot,
      });

      verdicts.push({ directory, ...verdict });
    }

    return verdicts;
  }

  /**
   * Collects the vocabulary of the project at `workingDirectory` and prints,
   * checks, or writes it, as the options ask.
   */
  public async collect(
    options: CollectOptions,
    workingDirectory: string,
  ): Promise<CollectResult> {
    const rejection = this.rejectionOf(options);

    if (rejection !== undefined) {
      return this.failed("🪙 Rejected the command line", { reason: rejection });
    }

    const configuration = await this.loadConfiguration(
      options,
      workingDirectory,
    );

    if ("failed" in configuration) {
      return configuration;
    }

    const words = await this.collectWords(configuration);

    if ("failed" in words) {
      return words;
    }

    const mode = this.selectMode(options);

    return mode === "print"
      ? {
          entries: [],
          failed: false,
          printed: this.print(words, options.format),
        }
      : this.deliver({ configuration, mode, words });
  }
}
