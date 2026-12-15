import path from "node:path";

import { RunService } from "@codometer/core";
import { FORMAT_NAMES } from "@codometer/interface";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type { MeasureOutcome, MeasureVerdict } from "./measure.types";
import type {
  MeasurementRun,
  MeasurementStart,
  RunRejection,
} from "@codometer/core";
import type { MeasureCommandOptions } from "@codometer/input";

/**
 * CLI entry point for the repository measurement workflow.
 */
@Command({
  arguments: "[directories...]",
  description:
    "Measure the working directory, or each directory named, and produce every resolved output",
  name: "measure",
})
@Injectable()
export class MeasureCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(MeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Says why a run was refused, as the lines that fail its directory. */
  private describeRejection(rejection: RunRejection): string {
    return rejection.kind === "configuration"
      ? rejection.reason
      : rejection.reasons.join("\n");
  }

  /**
   * Says a directory could not be measured, and why. A single run in the
   * working directory leaves its failure to the command line; named
   * directories each fail alone.
   */
  private failDirectory(
    error: unknown,
    directory: string,
    named: boolean,
  ): MeasureOutcome {
    if (!named) {
      throw error;
    }

    const reason = error instanceof Error ? error.message : String(error);

    this.logger.error(`📊 Failed to measure ${directory}`, undefined, {
      reason,
    });

    return { failed: true, report: reason };
  }

  /**
   * Says what a measurement found, in the order the run weighs it: what could not be measured, stale reports, then the breached limits, then that the run is done. Returns how the run went.
   */
  private logFindings(run: MeasurementRun): MeasureOutcome {
    const { findings } = run;

    if (findings.failures.length > 0) {
      this.logger.error(`📊 Failed to measure part of the run`, undefined, {
        failures: findings.failures,
      });
    }

    if (findings.stalePaths.length > 0) {
      this.logger.error(`📊 Found stale reports`, undefined, {
        paths: findings.stalePaths,
      });
    }

    if (findings.warnings.length > 0) {
      this.logger.warn(`📊 Breached a warning limit`, undefined, {
        limits: findings.warnings,
      });
    }

    if (findings.failing.length > 0) {
      this.logger.error(`📊 Breached a failing limit`, undefined, {
        limits: findings.failing,
      });
    }

    this.logger.info("✅ Finished the measurement run", undefined, {
      breachCount: findings.breachCount,
      inputCount: findings.inputCount,
    });

    return { failed: run.failed, report: run.report };
  }

  /**
   * Says what planning a measurement settled: the configuration it read, then
   * a refusal or the files it will leave out of the measurement.
   */
  private logStart(start: MeasurementStart): void {
    if (start.configurationPath !== undefined) {
      this.logger.debug("🗂️ Loaded the configuration", undefined, {
        configuredPath: start.configurationPath,
      });
    }

    if (start.rejection?.kind === "configuration") {
      this.logger.error(`📊 Rejected the configuration`, undefined, {
        reason: start.rejection.reason,
      });
    } else if (start.rejection !== undefined) {
      this.logger.error(`📊 Rejected the command line`, undefined, {
        reasons: start.rejection.reasons,
      });
    } else if (start.plan.outputPaths.length > 0) {
      this.logger.info(
        `📊 Excluded the files codometer writes from what it measures`,
        undefined,
        { paths: start.plan.outputPaths },
      );
    }
  }

  /**
   * One directory keeps standard output for its report; a caller measuring
   * several has no single report to pipe, and needs to know who failed.
   */
  private printVerdicts(verdicts: MeasureVerdict[]): void {
    if (verdicts.length > 1) {
      process.stdout.write(`${JSON.stringify(verdicts)}\n`);
    }
  }

  /** The directories to measure: each one named, or the process's working directory. */
  private resolveTargets(directories: string[]): string[] {
    return directories.length > 0
      ? directories.map((directory) => path.resolve(directory))
      : [this.resolveWorkingDirectory()];
  }

  /**
   * Returns the process's working directory, the only directory a run can measure: no flag overrides it.
   */
  private resolveWorkingDirectory(): string {
    const workingDirectory = path.resolve(process.cwd());

    this.logger.debug("🚀 Started the measurement run", undefined, {
      directory: workingDirectory,
    });

    return workingDirectory;
  }

  /** Reads the configuration a named directory holds, not the one beside the process. */
  private scopeConfiguration(
    options: MeasureCommandOptions,
    directory: string,
  ): MeasureCommandOptions {
    return options.config === undefined
      ? options
      : { ...options, config: path.resolve(directory, options.config) };
  }

  // 🌎 Public Methods

  /**
   * Parses the set of checks to fail on. A `--check` with no value is refused later rather than silently becoming write mode.
   */
  @Option({
    description: `Fail on a comma-separated set drawn from "limits" (the source tree), "weigh" (the declared builds) and "reports"`,
    flags: "--check [check]",
  })
  public parseCheck(value: string): string {
    return value;
  }

  /**
   * Parses the required configuration path, so the command line refuses a run without it.
   */
  @Option({
    description: "Path to the codometer configuration file (required)",
    flags: "--config <config>",
    required: true,
  })
  public parseConfig(value: string): string {
    return value;
  }

  /**
   * Parses what the run prints to standard output. Omitted, the configuration's `format` is used, not one inferred from other flags.
   */
  @Option({
    description: `What to print to standard output, one of ${FORMAT_NAMES.join(" and ")}`,
    flags: "-f, --format <format>",
  })
  public parseFormat(value: string): string {
    return value;
  }

  /**
   * Parses one glob, accumulating them into the array that replaces every configured input.
   */
  @Option({
    description:
      "Glob array measured in place of every configured input, with no configured input — not even the built-in codebase one — active",
    flags: "--inputs [globs...]",
  })
  public parseInputs(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /**
   * Parses the JSON report destination. `true` when no path is given, meaning the configured path is used.
   */
  @Option({
    description:
      "Write the JSON report, at the given path or the configured one",
    flags: "--output-json [outputJson]",
  })
  public parseOutputJson(value: string | true): string | true {
    return value;
  }

  /**
   * Parses the markdown badge destination. `true` when no path is given, meaning the configured path is used.
   */
  @Option({
    description:
      "Write the markdown badge block, at the given path or the configured one",
    flags: "--output-markdown [outputMarkdown]",
  })
  public parseOutputMarkdown(value: string | true): string | true {
    return value;
  }

  /**
   * Measure the working directory, or each named directory, and fail on any
   * failed run. Named directories avoid repeated start-up. The run is called
   * from here, not from a helper, to keep the call stack within the
   * callidescope depth limit.
   */
  async run(
    directories: string[],
    options: MeasureCommandOptions,
  ): Promise<void> {
    const named = directories.length > 0;
    const verdicts: MeasureVerdict[] = [];

    for (const directory of this.resolveTargets(directories)) {
      let outcome: MeasureOutcome;

      try {
        const start = await this.runService.planMeasurement(
          named ? this.scopeConfiguration(options, directory) : options,
          directory,
        );

        this.logStart(start);
        outcome =
          start.plan === undefined
            ? { failed: true, report: this.describeRejection(start.rejection) }
            : this.logFindings(
                this.runService.runMeasurement(start.plan, directory),
              );
      } catch (error: unknown) {
        outcome = this.failDirectory(error, directory, named);
      }

      process.exitCode = outcome.failed ? 1 : process.exitCode;
      verdicts.push({ directory, ok: !outcome.failed, report: outcome.report });
    }

    this.printVerdicts(verdicts);
  }
}
