import path from "node:path";

import { ConfigurationService, DEFAULT_INPUT_NAME } from "@codometer/input";
import {
  CODOMETER_MARKERS,
  ComparisonService,
  DeliveryService,
  DocumentsService,
  RenderConfigurationService,
  RenderService,
  ReportsService,
} from "@codometer/output";
import { Injectable } from "@nestjs/common";

import { MissingChangesError } from "../changes/changes.constants";
import { MeasureService } from "../measure/measure.service";
import { SourceScopeService } from "../measure/modules/source-scope/source-scope.service";

import { ConfigurationListingService } from "./modules/configuration-listing/configuration-listing.service";
import { DestinationsService } from "./modules/destinations/destinations.service";
import { ReportService } from "./modules/report/report.service";
import {
  CONFIGURATION_FORMATS,
  DEFAULT_CONFIGURATION_FORMAT,
  UnsupportedConfigurationFormatError,
} from "./run.constants";

import type { MeasurementResult } from "../measure/measure.types";
import type {
  ChangesRunOptions,
  ConfigurationRun,
  ConfigurationRunOptions,
  MeasuredDirectory,
  MeasureFindings,
  MeasurementRun,
  MeasurementStart,
  ReportFindingsArguments,
  RunPlan,
  RunRejection,
} from "./run.types";
import type {
  MeasureCommandOptions,
  ResolvedCodometerConfiguration,
} from "@codometer/input";
import type { CodometerChangeReport } from "@codometer/interface";
import type {
  DocumentDestination,
  MetricCollection,
  ReportLocation,
} from "@codometer/output";

/**
 * The whole run behind `codometer measure`, `changes` and `configuration`.
 *
 * Takes the working directory as an argument, never logs, and hands its host
 * what it found: what to log, what to print, and whether the run failed. A
 * measurement is one call, `measureDirectory`.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly measureService: MeasureService,
    private readonly deliveryService: DeliveryService,
    private readonly reportService: ReportService,
    private readonly destinationsService: DestinationsService,
    private readonly reportsService: ReportsService,
    private readonly comparisonService: ComparisonService,
    private readonly documentsService: DocumentsService,
    private readonly renderService: RenderService,
    private readonly listingService: ConfigurationListingService,
    private readonly renderConfigurationService: RenderConfigurationService,
    private readonly sourceScope: SourceScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Replaces every configured input with the `--inputs` globs, measured as the `language` analysis with no other input active. */
  private applyInputsOverride(
    configuration: ResolvedCodometerConfiguration,
    globs: string[] | undefined,
  ): ResolvedCodometerConfiguration {
    if (globs === undefined) {
      return configuration;
    }

    return {
      ...configuration,
      inputs: [
        {
          analyses: ["language"],
          compression: "none",
          directory: ".",
          exclude: [],
          include: globs,
          name: "Command Line",
        },
      ],
    };
  }

  /** Reads one project's reports, where each side has one, and joins them. */
  private compareReports(location: ReportLocation): MetricCollection {
    const { afterPath, beforePath, project } = location;

    return this.comparisonService.compare({
      after: this.reportsService.read(afterPath),
      before:
        beforePath === undefined
          ? undefined
          : this.reportsService.read(beforePath),
      project,
    });
  }

  /** Says what failed a run as plain lines: each failing limit, each part that could not be measured, each stale report. */
  private describeFindings(args: ReportFindingsArguments): string {
    const limits = this.enforcedFailures(args).map(
      (limit) =>
        `Breached ${limit.metric}: measured ${String(limit.measured)}, limit ${String(limit.limit)}`,
    );
    const failures = args.measurement.failures.map(
      (failure) => `Failed to measure ${failure.subject}: ${failure.reason}`,
    );
    const stale = args.stalePaths.map(
      (stalePath) => `Stale report ${stalePath}`,
    );

    return [...limits, ...failures, ...stale].join("\n");
  }

  /** The breached failing limits the run was asked to fail on: `--check limits` takes those on the source tree, `--check weigh` those on every other input. */
  private enforcedFailures(
    args: ReportFindingsArguments,
  ): MeasurementResult["limits"] {
    return args.measurement.limits.filter(
      (limit) =>
        limit.breached &&
        limit.severity === "fail" &&
        (limit.target === DEFAULT_INPUT_NAME
          ? args.mode.checksLimits
          : args.mode.checksWeigh),
    );
  }

  /** Whether the run fails: writing or gating outputs cannot pass on partial data, a stale report, or an enforced breach. */
  private failsRun(args: ReportFindingsArguments): boolean {
    const { mode } = args;
    const partial =
      args.measurement.failures.length > 0 &&
      (mode.checksLimits ||
        mode.checksWeigh ||
        mode.checksReports ||
        mode.writesJson ||
        mode.writesMarkdown);

    return (
      partial ||
      args.stalePaths.length > 0 ||
      this.enforcedFailures(args).length > 0
    );
  }

  /** Weighs what a measurement found into what its host logs. */
  private findFindings(args: ReportFindingsArguments): MeasureFindings {
    const breached = args.measurement.limits.filter((limit) => limit.breached);

    return {
      breachCount: breached.length,
      failing: breached.filter((limit) => limit.severity === "fail"),
      failures: args.measurement.failures,
      inputCount: args.measurement.inputs.length,
      stalePaths: args.stalePaths,
      warnings: breached.filter((limit) => limit.severity === "warn"),
    };
  }

  /**
   * Reads the flags into the mode, configuration, print format, and output
   * destinations. Settles a refusal into `rejection`, so the host stops there.
   */
  private async planMeasurement(
    options: MeasureCommandOptions,
    workingDirectory: string,
  ): Promise<MeasurementStart> {
    const { errors: modeErrors, mode } =
      this.configurationService.selectMode(options);

    if (modeErrors.length > 0) {
      return {
        configurationPath: undefined,
        plan: undefined,
        rejection: { kind: "command-line", reasons: modeErrors },
      };
    }

    const loaded = await this.readConfiguration(options);

    if ("rejection" in loaded) {
      return {
        configurationPath: undefined,
        plan: undefined,
        rejection: loaded.rejection,
      };
    }

    const { configurationPath } = loaded;
    const overridden = this.applyInputsOverride(
      loaded.configuration,
      options.inputs,
    );
    // A source-only run, `--check limits` without `--check weigh`, needs no build.
    const configuration =
      mode.checksLimits && !mode.checksWeigh
        ? this.sourceScope.narrow(overridden)
        : overridden;
    const formatErrors: string[] = [];
    const format = this.configurationService.resolveFormat(
      options.format,
      configuration.format,
      formatErrors,
    );
    const { destinations, errors: destinationErrors } =
      this.destinationsService.resolveDestinations({
        configuration,
        options,
        workingDirectory,
      });

    if (formatErrors.length > 0 || destinationErrors.length > 0) {
      return {
        configurationPath,
        plan: undefined,
        rejection: {
          kind: "command-line",
          reasons: [...formatErrors, ...destinationErrors],
        },
      };
    }

    const plan: RunPlan = {
      configuration,
      consoleMarkdown: this.destinationsService.resolveConsoleMarkdown({
        configuration,
        options,
        workingDirectory,
      }),
      destinations,
      format,
      mode,
      outputPaths: this.destinationsService.listOutputPaths({
        destinations,
        workingDirectory,
      }),
    };

    return { configurationPath, plan, rejection: undefined };
  }

  /**
   * Read the configuration, or say why it could not be read.
   * `--config` is required; no file is searched for.
   */
  private async readConfiguration(options: MeasureCommandOptions): Promise<
    | {
        configuration: ResolvedCodometerConfiguration;
        configurationPath: string;
      }
    | { rejection: RunRejection }
  > {
    try {
      const configurationPath =
        this.configurationService.requireConfigurationPath(
          options.config,
          "--config",
        );

      return {
        configuration: await this.configurationService.loadConfiguration({
          configurationPath,
        }),
        configurationPath,
      };
    } catch (error: unknown) {
      return {
        rejection: {
          kind: "configuration",
          reasons: [error instanceof Error ? error.message : String(error)],
        },
      };
    }
  }

  /** The file and document the options name for a change report. */
  private readDestination(options: ChangesRunOptions): DocumentDestination {
    return {
      markdown: this.configurationService.parseOptionalOption(options.markdown),
      output: this.configurationService.parseOptionalOption(options.output),
    };
  }

  // 🌎 Public Methods

  /** Diffs every project's report against the baseline, from the directory the options name beneath the working directory. */
  collectChanges(
    options: ChangesRunOptions,
    workingDirectory: string,
  ): MetricCollection {
    const directory = this.configurationService.parseOptionalOption(
      options.directory,
    );

    const collections = this.reportsService
      .find({
        baselineDirectory: this.configurationService.parseOptionalOption(
          options.baseline,
        ),
        workingDirectory: path.resolve(workingDirectory, directory ?? ""),
      })
      .map((location) => this.compareReports(location));

    return {
      failures: collections.flatMap((collection) => collection.failures),
      rows: collections.flatMap((collection) => collection.rows),
    };
  }

  /** Renders what a branch changed, by the types `--config` declares, and emits it within `--maximum-characters`. */
  async emitChangeReport(
    options: ChangesRunOptions,
    report: CodometerChangeReport,
  ): Promise<void> {
    const configurationPath =
      this.configurationService.requireConfigurationPath(
        this.configurationService.parseOptionalOption(options.config),
        "--config",
      );
    const { changes } = await this.configurationService.loadConfiguration({
      configurationPath,
    });

    if (changes === undefined) {
      throw new MissingChangesError(configurationPath);
    }

    const limit = this.configurationService.parseOptionalOption(
      options.maximumCharacters,
    );
    const maximumCharacters = limit === undefined ? undefined : Number(limit);
    const body = this.renderService.renderChanges({
      baselineUrl: this.configurationService.parseOptionalOption(
        options.baselineUrl,
      ),
      maximumCharacters:
        maximumCharacters &&
        maximumCharacters -
          this.documentsService.wrap("", CODOMETER_MARKERS).length,
      pullRequestUrl: this.configurationService.parseOptionalOption(
        options.pullRequestUrl,
      ),
      report,
      types: changes.types,
    });

    await this.documentsService.emit({
      body,
      destination: this.readDestination(options),
      label: "codometer changes",
      markers: CODOMETER_MARKERS,
      maximumCharacters,
    });
  }

  /** Renders what `collectChanges` found and puts it where the options say: a file, a document, or standard output. */
  async emitChanges(
    options: ChangesRunOptions,
    collection: MetricCollection,
  ): Promise<void> {
    const body = this.renderService.renderSection({
      baselineUrl: this.configurationService.parseOptionalOption(
        options.baselineUrl,
      ),
      failures: collection.failures,
      rows: collection.rows,
    });

    await this.documentsService.emit({
      body,
      destination: this.readDestination(options),
      label: "codometer changes",
      markers: CODOMETER_MARKERS,
    });
  }

  /**
   * Finds and renders the configuration beneath the directory. Reads
   * configuration only, never measurement, so no build is needed and no limit
   * is evaluated.
   */
  async listConfigurations(
    options: ConfigurationRunOptions,
    workingDirectory: string,
  ): Promise<ConfigurationRun> {
    const format = options.format ?? DEFAULT_CONFIGURATION_FORMAT;

    if (!(CONFIGURATION_FORMATS as readonly string[]).includes(format)) {
      throw new UnsupportedConfigurationFormatError(format);
    }

    const configurationPath =
      this.configurationService.requireConfigurationPath(
        options.config,
        "--config",
      );
    const { described, rootError } =
      await this.listingService.describeConfigurations({
        configurationPath,
        workingDirectory: path.resolve(
          workingDirectory,
          options.directory ?? "",
        ),
      });

    return {
      configurationCount: described.length,
      document: this.renderConfigurationService.render({
        described,
        format,
        limitRows: this.renderConfigurationService.toLimitRows(described),
        limitsOnly: options.limits === true,
        rootError,
      }),
      rootError,
      unreadableCount: described.filter((entry) => entry.error !== undefined)
        .length,
    };
  }

  /** Measures one directory from plan to delivered outputs. A refusal is `start.rejection`; a fault mid-run is `failure`. */
  async measureDirectory(
    options: MeasureCommandOptions,
    directory: string,
  ): Promise<MeasuredDirectory> {
    // One frame, for the callidescope depth limit.
    const start = await this.planMeasurement(options, directory);

    if (start.plan === undefined) {
      return {
        failed: true,
        failure: undefined,
        report: start.rejection.reasons.join("\n"),
        run: undefined,
        start,
      };
    }

    try {
      const { configuration, consoleMarkdown, destinations, format, mode } =
        start.plan;
      const measurement = this.measureService.measure({
        configuration,
        outputPaths: start.plan.outputPaths,
        workingDirectory: directory,
      });
      const stalePaths = this.deliveryService.deliver({
        consoleMarkdown,
        destinations,
        format,
        measurement,
        mode,
        report: this.reportService.build(measurement),
        scope: this.destinationsService.selectScope(directory),
      });
      const findings = { measurement, mode, stalePaths };
      const failed = this.failsRun(findings);
      const run: MeasurementRun = {
        failed,
        findings: this.findFindings(findings),
        report: failed ? this.describeFindings(findings) : "",
      };

      return {
        failed: run.failed,
        failure: undefined,
        report: run.report,
        run,
        start,
      };
    } catch (error: unknown) {
      const failure = error instanceof Error ? error : new Error(String(error));

      return {
        failed: true,
        failure,
        report: failure.message,
        run: undefined,
        start,
      };
    }
  }
}
