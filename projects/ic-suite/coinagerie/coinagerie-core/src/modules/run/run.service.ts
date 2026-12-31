import path from "node:path";

import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InvalidConfigurationError,
  MalformedGlossaryError,
} from "@coinagerie/interface";
import {
  DeliveryService,
  JsonService,
  MarkdownService,
  ReconciliationService,
} from "@coinagerie/output";
import { Injectable } from "@nestjs/common";

import { MeasurementService } from "./modules/measurement/measurement.service";
import {
  findModeConflict,
  MEASURE_FORMATS,
  REPORT_MARK,
} from "./run.constants";

import type { ReadProject } from "./modules/measurement/measurement.types";
import type {
  Change,
  CheckMode,
  CheckVerdict,
  DirectoryVerdict,
  MeasureDirectoriesArguments,
  MeasureEntry,
  MeasureMode,
  MeasureOptions,
  MeasureResult,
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
    private readonly reconciliationService: ReconciliationService,
    private readonly deliveryService: DeliveryService,
    private readonly jsonService: JsonService,
    private readonly markdownService: MarkdownService,
    private readonly measurementService: MeasurementService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Judges a check: every destination that disagrees with the code fails the run. */
  private checkEntries(disagreeing: readonly Change[]): MeasureResult {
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

  /**
   * Checks or writes the destinations, keeping what a check found out of
   * step or a write changed; none without a destination.
   */
  private checkOrWrite(args: {
    configuration: ResolvedCoinagerieConfiguration;
    mode: CheckMode;
    words: string[];
  }): Change[] | undefined {
    const destinations = args.configuration.outputs;
    const { words } = args;

    if (destinations.length === 0) {
      return undefined;
    }

    return args.mode === "check"
      ? this.deliveryService
          .check({ destinations, words })
          .filter(
            ({ missing, stale }) => missing.length > 0 || stale.length > 0,
          )
      : this.deliveryService
          .write({ destinations, words })
          .filter(({ written }) => written);
  }

  /** A failed run that says why. */
  private failed(
    message: string,
    context: Record<string, unknown>,
  ): MeasureResult {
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
  ): MeasureEntry {
    return { context, level: "error", message };
  }

  /** Whether the filesystem refused a destination, as a directory path does. */
  private isFilesystemRefusal(error: unknown): boolean {
    return error instanceof Error && "code" in error;
  }

  /** The flags that override the configuration file, as the configuration reads them. */
  private overridesFrom(options: MeasureOptions): ConfigurationOverrides {
    return {
      description: options.description,
      excludePaths: options.excludePaths,
      include: options.include,
      outputJson: options.outputJson,
      outputMarkdown: options.outputMarkdown,
    };
  }

  /**
   * Refuses the flags, then reads the project, or reports why it cannot. A fault
   * in the configuration, which is code, names the file.
   */
  private async prepare(
    options: MeasureOptions,
    workingDirectory: string,
  ): Promise<MeasureResult | ReadProject> {
    const rejection = this.rejectionOf(options);

    if (rejection !== undefined) {
      return this.failed("🪙 Rejected the command line", { reason: rejection });
    }

    if (options.config === undefined) {
      return this.failed("🪙 Rejected the command line", {
        reason: new ConfigurationPathRequiredError("--config").message,
      });
    }

    try {
      return await this.measurementService.readProject({
        configurationPath: options.config,
        overrides: this.overridesFrom(options),
        workingDirectory,
      });
    } catch (error: unknown) {
      if (
        !(error instanceof InvalidConfigurationError) &&
        !(error instanceof ConfigurationFileNotFoundError)
      ) {
        throw error;
      }

      return this.failed("🪙 Rejected the configuration", {
        reason: error.message,
      });
    }
  }

  /**
   * The glossary for the vocabulary, every definition empty: the markdown
   * block, or the flat JSON object when `--format json` asks.
   */
  private print(words: string[], format: string | undefined): string {
    const glossary = this.reconciliationService.reconcile(words, new Map());

    return format === "json"
      ? this.jsonService.render(glossary)
      : `${this.markdownService.render({ glossary })}\n`;
  }

  /** Why the flags cannot be run, or `undefined` when they can. */
  private rejectionOf(options: MeasureOptions): string | undefined {
    const conflict = findModeConflict(options);

    if (conflict !== undefined) {
      return conflict;
    }

    if (
      options.format !== undefined &&
      !MEASURE_FORMATS.includes(options.format)
    ) {
      return `--format must be one of ${MEASURE_FORMATS.join(", ")}, not "${options.format}"`;
    }

    if (
      options.format !== undefined &&
      (options.check === true || options.write === true)
    ) {
      return "--format prints the words, so it cannot be combined with --check or --write";
    }

    return undefined;
  }

  /** A write, saying which files changed. */
  private reportWritten(changes: readonly Change[]): MeasureResult {
    return this.succeeded(
      changes.map(({ missing, path: file, stale }) => ({
        context: { added: missing, deleted: stale, path: file },
        level: "info",
        message: "🪙 Wrote the glossary",
      })),
    );
  }

  /** The mode the flags ask for. */
  private selectMode(options: MeasureOptions): MeasureMode {
    if (options.write === true) {
      return "write";
    }

    return options.format === undefined ? "check" : "print";
  }

  /** A run that did not fail, with what it has to say. */
  private succeeded(entries: readonly MeasureEntry[]): MeasureResult {
    return { entries, failed: false, printed: undefined };
  }

  /** The verdict for one project's changes, as the report lines naming them. */
  private verdictOf(args: {
    changes: readonly Change[] | undefined;
    configurationPath: string;
    mode: CheckMode;
    workspaceRoot: string;
  }): CheckVerdict {
    const { changes, mode, workspaceRoot } = args;
    const relative = (file: string): string =>
      path.relative(workspaceRoot, file);

    if (changes === undefined) {
      return {
        ok: false,
        report: `${REPORT_MARK} Found no glossary destination to ${mode}: ${relative(args.configurationPath)}`,
      };
    }

    return {
      ok: mode === "write" || changes.length === 0,
      report: changes
        .map(({ missing, path: file, stale }) =>
          mode === "write"
            ? `${REPORT_MARK} Wrote the glossary: ${relative(file)}`
            : `${REPORT_MARK} Found a glossary out of step with the code: ${relative(file)}\n  missing: ${missing.join(", ")}\n  stale: ${stale.join(", ")}`,
        )
        .join("\n"),
    };
  }

  // 🌎 Public Methods

  /**
   * Judges or rewrites each named project in turn, one verdict apiece. A
   * project that cannot be run fails with its reason, never throwing.
   */
  public async measureDirectories(
    args: MeasureDirectoriesArguments,
  ): Promise<DirectoryVerdict[]> {
    const verdicts: DirectoryVerdict[] = [];
    const { mode, workspaceRoot } = args;

    for (const directory of args.directories) {
      const root = path.resolve(workspaceRoot, directory);

      try {
        const { configuration, words } =
          await this.measurementService.readProject({
            configurationPath: args.projectConfigurationPath,
            overrides: {},
            rootDirectory: root,
            workingDirectory: root,
          });
        const changes = this.checkOrWrite({ configuration, mode, words });

        verdicts.push({
          directory,
          ...this.verdictOf({
            changes,
            configurationPath: configuration.configurationPath,
            mode,
            workspaceRoot,
          }),
        });
      } catch (error) {
        verdicts.push({
          directory,
          ok: false,
          report: `${REPORT_MARK} Could not ${mode} ${path.relative(workspaceRoot, root)}: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }

    return verdicts;
  }

  /**
   * Collects the vocabulary of the project at `workingDirectory` and prints,
   * checks, or writes it, as the options ask.
   */
  public async measureDirectory(
    options: MeasureOptions,
    workingDirectory: string,
  ): Promise<MeasureResult> {
    const prepared = await this.prepare(options, workingDirectory);

    if ("failed" in prepared) {
      return prepared;
    }

    const { configuration, words } = prepared;
    const mode = this.selectMode(options);

    if (mode === "print") {
      return {
        entries: [],
        failed: false,
        printed: this.print(words, options.format),
      };
    }

    try {
      const changes = this.checkOrWrite({ configuration, mode, words });

      if (changes === undefined) {
        return this.failed(`🪙 Found no glossary destination to ${mode}`, {
          configurationPath: configuration.configurationPath,
        });
      }

      return mode === "check"
        ? this.checkEntries(changes)
        : this.reportWritten(changes);
    } catch (error: unknown) {
      if (
        !(error instanceof MalformedGlossaryError) &&
        !this.isFilesystemRefusal(error)
      ) {
        throw error;
      }

      return this.failed(
        error instanceof MalformedGlossaryError
          ? "🪙 Refused a glossary it cannot parse"
          : "🪙 Refused a glossary it cannot read",
        { reason: error instanceof Error ? error.message : String(error) },
      );
    }
  }
}
