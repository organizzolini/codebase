import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationPathRequiredError,
  ProjectTsconfigPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "@codependix/interface";
import { CombinedOutputService, PathReportService } from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { BoundaryCheckService } from "../boundaries/modules/boundary-check/boundary-check.service";

import { GraphRunService } from "./modules/graph-run/graph-run.service";
import { PathQueryService } from "./modules/path-query/path-query.service";
import { RunContextService } from "./modules/run-context/run-context.service";
import {
  CONFIG_FLAG_SURFACE,
  PATH_MISSING_ARGUMENTS_ERROR,
} from "./run.constants";

import type { GraphRunContext } from "./modules/run-context/run-context.types";
import type { MapRun, PathRun, RunRejection } from "./run.types";
import type {
  CodependixRunMode,
  MapCommandOptions,
  PathCommandOptions,
  RunMode,
} from "@codependix/interface";
import type {
  BoundaryReportArguments,
  CombinedOutputFormat,
} from "@codependix/output";

/**
 * The whole run behind `codependix map` and `codependix path`.
 *
 * Takes the working directory as an argument, never logs, and hands its host what it found.
 * A user refusal comes back as a `rejection`, never a throw; only a fault in the tool throws or
 * lands in `failure`. A refusal raised before any run starts, such as the commander `--config`
 * parser's, stays the host's.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundaryCheckService: BoundaryCheckService,
    private readonly combinedOutputService: CombinedOutputService,
    private readonly configurationService: ConfigurationService,
    private readonly graphRunService: GraphRunService,
    private readonly pathQueryService: PathQueryService,
    private readonly pathReportService: PathReportService,
    private readonly runContextService: RunContextService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What a boundary pass found, added only when `--format` or an output path was given.
   */
  private buildBoundaryReport(
    run: MapRun,
    options: MapCommandOptions,
  ): BoundaryReportArguments | undefined {
    const asked =
      options.format !== undefined ||
      options.jsonOutput !== undefined ||
      options.markdownOutput !== undefined;

    if (run.boundaryOutcome === undefined || !asked) return undefined;

    return {
      judgedProjects: run.selectedProjects.map((project) => project.name),
      outcome: run.boundaryOutcome,
    };
  }

  /**
   * Reads what a step resolves, or the rejection a user refusal in it becomes. A fault in the
   * tool still throws.
   */
  private async guardRefusal<T>(
    step: () => Promise<T> | T,
  ): Promise<
    | { rejection: RunRejection; value: undefined }
    | { rejection: undefined; value: T }
  > {
    try {
      return { rejection: undefined, value: await step() };
    } catch (error) {
      const rejection = this.readRejection(error);

      if (rejection === undefined) throw error;

      return { rejection, value: undefined };
    }
  }

  /**
   * Runs a resolved mode's passes into `run`, then writes the combined output: every active
   * graph's data, plus the boundary findings when `buildBoundaryReport` carries them. Each pass
   * lands in `run` as it finishes, so a later throw loses nothing; the output is written here,
   * not in a helper, to keep the call stack within the callidescope depth limit.
   */
  private async mapMode(args: {
    context: GraphRunContext;
    format: CombinedOutputFormat;
    mode: RunMode;
    options: MapCommandOptions;
    run: MapRun;
  }): Promise<void> {
    const { context, format, mode, options, run } = args;

    run.selectedProjects = context.selectedProjects;
    run.unmatched = this.runContextService.findUnmatchedSelection(context);

    if (this.configurationService.touchesFiles(mode)) {
      run.exportRun = await this.graphRunService.exportGraphs(context);
    }

    if (mode.checksBoundaries) {
      run.boundaryOutcome =
        await this.boundaryCheckService.judgeBoundaries(context);
    }

    const boundaries = this.buildBoundaryReport(run, options);
    const combinedGraphs = run.exportRun?.combinedGraphs;

    if (combinedGraphs === undefined && boundaries === undefined) return;

    this.combinedOutputService.writeCombined({
      boundaries,
      format,
      graphs: combinedGraphs ?? {},
      jsonOutputPath: options.jsonOutput,
      markdownOutputPath: options.markdownOutput,
      workingDirectory: context.workingDirectory,
    });
  }

  /**
   * Reads a thrown user refusal as a rejection, or nothing for a fault in the tool. An
   * `InputError` is a command-line mistake; the rest come from the configuration file or paths.
   */
  private readRejection(error: unknown): RunRejection | undefined {
    if (error instanceof InputError) {
      return { kind: "command-line", reasons: [error.message] };
    }

    return error instanceof ConfigurationFileNotFoundError ||
      error instanceof ConfigurationPathRequiredError ||
      error instanceof ProjectConfigurationPathRequiredError ||
      error instanceof ProjectTsconfigPathRequiredError ||
      error instanceof UnknownConfigurationFileTypeError
      ? { kind: "configuration", reasons: [error.message] }
      : undefined;
  }

  /** Resolves the context every pass reads, from the configuration this run was given. */
  private async resolveContext(args: {
    mode: CodependixRunMode;
    options: MapCommandOptions;
    workingDirectory: string;
  }): Promise<GraphRunContext> {
    const { options, workingDirectory, ...rest } = args;

    return this.runContextService.build({
      ...rest,
      configuration: this.configurationService.requireConfigurationPath(
        options.config,
        CONFIG_FLAG_SURFACE,
      ),
      options,
      workingDirectory: path.resolve(workingDirectory, options.directory ?? ""),
    });
  }

  // 🌎 Public Methods

  /** Finds the shortest connecting path between two nodes across the active graph levels. */
  async findPath(
    passedParameters: string[],
    options: PathCommandOptions,
    workingDirectory: string,
  ): Promise<PathRun> {
    const [from, to] = passedParameters;

    if (!from || !to) {
      return {
        content: undefined,
        rejection: {
          kind: "command-line",
          reasons: [PATH_MISSING_ARGUMENTS_ERROR],
        },
      };
    }

    const { errors, format } = this.pathReportService.resolveFormat(
      options.format,
    );

    if (errors.length > 0) {
      return {
        content: undefined,
        rejection: { kind: "command-line", reasons: errors },
      };
    }

    const { rejection, value: context } = await this.guardRefusal(async () =>
      this.resolveContext({ mode: "check", options, workingDirectory }),
    );

    if (rejection !== undefined) return { content: undefined, rejection };

    const results = await this.pathQueryService.query({ context, from, to });

    return {
      content: this.pathReportService.render({ format, results }),
      rejection: undefined,
    };
  }

  /**
   * Runs whatever the command line asked for: exports, boundaries, or both. A user refusal is
   * the `rejection`; a fault in the tool lands in `failure`, beside what ran before it, so the
   * host reports both.
   */
  async mapWorkspace(
    options: MapCommandOptions,
    workingDirectory: string,
  ): Promise<MapRun> {
    const run: MapRun = {
      boundaryOutcome: undefined,
      exportRun: undefined,
      failure: undefined,
      rejection: undefined,
      selectedProjects: [],
      unmatched: undefined,
    };

    try {
      const { rejection, value } = await this.guardRefusal(
        async (): Promise<
          | {
              context: GraphRunContext;
              format: CombinedOutputFormat;
              mode: RunMode;
            }
          | { reasons: string[] }
        > => {
          const { errors, mode } =
            await this.configurationService.selectMode(options);
          const { errors: formatErrors, format } =
            this.combinedOutputService.resolveFormat(options.format);
          const reasons = [...errors, ...formatErrors];

          return reasons.length > 0
            ? { reasons }
            : {
                context: await this.resolveContext({
                  mode: mode.writes ? "write" : "check",
                  options,
                  workingDirectory,
                }),
                format,
                mode,
              };
        },
      );

      if (rejection !== undefined) {
        run.rejection = rejection;
      } else if ("reasons" in value) {
        run.rejection = { kind: "command-line", reasons: value.reasons };
      } else {
        await this.mapMode({ ...value, options, run });
      }
    } catch (error) {
      run.failure = { error };
    }

    return run;
  }
}
