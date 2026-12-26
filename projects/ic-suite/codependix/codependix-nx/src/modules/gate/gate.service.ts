import { readFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import {
  BoundaryOutcomeReportService,
  BoundaryReportService,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { PluginService } from "../plugin/plugin.service";

import {
  BOUNDARIES_CHECK,
  EXECUTOR_OPTION_SURFACE,
  NX_CONFIGURATION_FILENAME,
  UNCACHEABLE_SELECTION_MESSAGE,
} from "./gate.constants";

import type {
  BuildRunOptionsArguments,
  DescribeFindingsArguments,
  GateOptions,
  GateSelection,
  GateVerdict,
  RunGateArguments,
  RunReview,
} from "./gate.types";
import type { MapRun } from "@codependix/core";
import type { MeasureCommandOptions } from "@codependix/interface";

/**
 * Prepares the run behind one gate, `--check boundaries` over the projects it judges, and judges
 * what the run found. The host runs it in this process.
 */
@Injectable()
export class GateService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundaryOutcomeReportService: BoundaryOutcomeReportService,
    private readonly boundaryReportService: BoundaryReportService,
    private readonly configurationService: ConfigurationService,
    private readonly pluginService: PluginService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads a list of names from an executor option. Entries are split on commas and blanks
   * dropped, so `--projects="a, b,"` names two projects.
   */
  private readNameList(value: readonly string[] | undefined): string[] {
    return (value ?? [])
      .flatMap((entry) => entry.split(","))
      .map((entry) => entry.trim())
      .filter((entry) => entry !== "");
  }

  /**
   * Reads the workspace's `nx.json`, or nothing when it cannot be read. The caller falls back
   * to the conventional paths.
   */
  private readNxConfiguration(workspaceRoot: string): unknown {
    try {
      return JSON.parse(
        readFileSync(
          path.join(workspaceRoot, NX_CONFIGURATION_FILENAME),
          "utf8",
        ),
      ) as unknown;
    } catch {
      return undefined;
    }
  }

  // 🌎 Public Methods

  /**
   * Builds the run options judging a selection. The configuration resolves against the
   * workspace root, since the run reads relative paths from the process's directory.
   */
  public buildRunOptions(
    args: BuildRunOptionsArguments,
  ): MeasureCommandOptions {
    return {
      check: BOUNDARIES_CHECK,
      config: path.resolve(args.workspaceRoot, args.configurationPath),
      dependencies: args.dependencies,
      directory: args.workspaceRoot,
      projects: args.projects.length > 0 ? args.projects.join(",") : undefined,
      tags: args.tags.length > 0 ? args.tags.join(",") : undefined,
    };
  }

  /**
   * Describes a boundary pass, one line per finding. Findings on judged projects fail; others note.
   */
  public describeFindings(args: DescribeFindingsArguments): GateVerdict {
    const { judgedProjects, outcome } = args;

    return {
      success: ![...outcome.failures, ...outcome.violations].some(
        ({ verdict }) => verdict === "fail",
      ),
      terminalOutput: [
        ...this.boundaryOutcomeReportService.renderFailures(
          outcome.failures,
          judgedProjects,
        ),
        ...outcome.violations.map((violation) =>
          this.boundaryReportService.renderViolation({
            isNote: violation.verdict === "note",
            violation,
          }),
        ),
      ].join("\n"),
    };
  }

  /**
   * Judges a finished run by its findings. A run that was refused, stopped part-way, or made
   * no boundary pass fails.
   */
  public judgeRun(run: MapRun): GateVerdict {
    const review = this.reviewRun(run);

    if ("problem" in review) {
      return { success: false, terminalOutput: review.problem };
    }

    const verdict = this.describeFindings({
      judgedProjects: run.selectedProjects.map(({ name }) => name),
      outcome: review.outcome,
    });
    const unmatched = [
      ...(run.unmatched?.projects ?? []),
      ...(run.unmatched?.tags ?? []),
    ];

    return unmatched.length === 0
      ? verdict
      : {
          ...verdict,
          terminalOutput:
            `Ignored selection entries that matched no project: ${unmatched.join(", ")}\n${verdict.terminalOutput}`.trim(),
        };
  }

  /** Whether a selection names exactly the project the target belongs to. */
  public judgesOwnProject(args: {
    projectName: string | undefined;
    selection: GateSelection;
  }): boolean {
    return (
      args.selection.tags.length === 0 &&
      args.selection.projects.length === 1 &&
      args.selection.projects[0] === args.projectName
    );
  }

  /**
   * Prepares the options of one gate's run. A cached target may judge only its own project, since
   * its inputs cover nothing else.
   */
  public prepareRun(args: RunGateArguments): MeasureCommandOptions {
    const selection = this.resolveSelection(args);

    if (args.cached && !this.judgesOwnProject({ ...args, selection })) {
      throw new Error(UNCACHEABLE_SELECTION_MESSAGE);
    }

    return this.buildRunOptions({
      ...selection,
      configurationPath: this.resolveConfigurationPath({
        configuration: args.options.configuration,
        workspaceRoot: args.workspaceRoot,
      }),
      dependencies: args.options.dependencies !== false,
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * Resolves the configuration path one gate runs with: the `configuration` option, else the path
   * read back from `nx.json`.
   */
  public resolveConfigurationPath(args: {
    configuration?: string | undefined;
    workspaceRoot: string;
  }): string {
    if (args.configuration !== undefined) {
      return this.configurationService.requireConfigurationPath(
        args.configuration,
        EXECUTOR_OPTION_SURFACE,
      );
    }

    return this.pluginService.resolvePluginOptions({
      options: this.pluginService.readRegisteredOptions(
        this.readNxConfiguration(args.workspaceRoot),
      ),
    }).configurationPath;
  }

  /**
   * Resolves which projects one gate judges: the named `projects` or `tags`, else its own project.
   * Throws rather than judge nothing.
   */
  public resolveSelection(args: {
    options: GateOptions;
    projectName: string | undefined;
  }): GateSelection {
    const projects = this.readNameList(args.options.projects);
    const tags = this.readNameList(args.options.tags);

    if (projects.length > 0 || tags.length > 0) {
      return { projects, tags };
    }

    if (args.projectName === undefined) {
      throw new Error(
        "The codependix gate executor must be run against a project, or given `projects` or `tags`.",
      );
    }

    return { projects: [args.projectName], tags };
  }

  /**
   * Reads a run's boundary findings, or why it gave none. A refusal is the rejection and a
   * tool fault the failure.
   */
  public reviewRun(run: MapRun): RunReview {
    if (run.rejection !== undefined) {
      const { kind, reasons } = run.rejection;

      return {
        problem:
          kind === "command-line"
            ? `Rejected the command line: ${reasons.join("; ")}`
            : `Failed running codependix: ${reasons.join(" ")}`,
      };
    }

    if (run.failure !== undefined) {
      const { error } = run.failure;

      return {
        problem: `Failed running codependix: ${error instanceof Error ? error.message : String(error)}`,
      };
    }

    return run.boundaryOutcome === undefined
      ? { problem: "The codependix run made no boundary pass." }
      : { outcome: run.boundaryOutcome };
  }
}
