import path from "node:path";

import {
  BoundaryOutcomeReportService,
  BoundaryReportService,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { PluginService } from "../plugin/plugin.service";

import {
  BOUNDARIES_CHECK,
  NO_RULE_JUDGED,
  UNCACHEABLE_SELECTION_MESSAGE,
} from "./gate.constants";

import type {
  BuildRunOptionsArguments,
  DescribeFindingsArguments,
  GateOptions,
  GateSelection,
  GateVerdict,
  NoteUnjudgedArguments,
  RunGateArguments,
  RunReview,
} from "./gate.types";
import type { MeasureRun } from "@codependix/core";
import type { MeasureCommandOptions } from "@codependix/interface";
import type { BoundaryCheckOutcome } from "@codependix/output";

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
    private readonly pluginService: PluginService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why a run was refused or stopped, or nothing when it finished. */
  private describeProblem(run: MeasureRun): string | undefined {
    if (run.rejection !== undefined) {
      const { kind, reasons } = run.rejection;

      return kind === "command-line"
        ? `Rejected the command line: ${reasons.join("; ")}`
        : `Failed running codependix: ${reasons.join(" ")}`;
    }

    if (run.failure !== undefined) {
      const { error } = run.failure;

      return `Failed running codependix: ${error instanceof Error ? error.message : String(error)}`;
    }

    return undefined;
  }

  /** Judges what a run found for its projects, saying where it held nothing. */
  private judgeOutcome(
    run: MeasureRun,
    outcome: BoundaryCheckOutcome,
  ): GateVerdict {
    const projects = run.selectedProjects.map(({ name }) => name);

    return this.noteUnjudged({
      outcome,
      projects,
      verdict: this.describeFindings({ judgedProjects: projects, outcome }),
    });
  }

  /** A `write` fails when it wrote no export, or one could not be written. */
  private judgeWrite(run: MeasureRun): GateVerdict {
    const problem = this.describeProblem(run);

    if (problem !== undefined || run.exportRun === undefined) {
      return {
        success: false,
        terminalOutput: problem ?? "The codependix run made no export pass.",
      };
    }

    const { failures } = run.exportRun.outcome;

    return {
      success: failures.length === 0,
      terminalOutput: failures
        .map(({ error, projectName }) => `${projectName}: ${error}`)
        .join("\n"),
    };
  }

  /** Says which selection entries matched no project. */
  private noteUnmatched(run: MeasureRun, verdict: GateVerdict): GateVerdict {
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

  // 🌎 Public Methods

  /**
   * Builds the run options judging a selection. The configuration resolves against the
   * workspace root, since the run reads relative paths from the process's directory.
   */
  public buildRunOptions(
    args: BuildRunOptionsArguments,
  ): MeasureCommandOptions {
    return {
      ...(args.write ? { write: true } : { check: BOUNDARIES_CHECK }),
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
   * Judges a finished run's findings, or a `write`'s exports. A refused or stopped run, or one with no pass, fails.
   */
  public judgeRun(
    run: MeasureRun,
    options: Pick<GateOptions, "write"> = {},
  ): GateVerdict {
    if (options.write === true) return this.judgeWrite(run);

    const review = this.reviewRun(run);

    if ("problem" in review) {
      return { success: false, terminalOutput: review.problem };
    }

    return this.noteUnmatched(run, this.judgeOutcome(run, review.outcome));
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
   * Says at which levels with rules no project had a graph, or that no rule was judged.
   * A failed level says why itself.
   */
  public noteUnjudged({
    outcome,
    projects,
    verdict,
  }: NoteUnjudgedArguments): GateVerdict {
    const holds = (names: readonly string[]): boolean =>
      projects.some((name) => names.includes(name));
    const failed = new Set(
      outcome.failures
        .filter((failure) => holds(failure.projects))
        .map(({ level }) => level),
    );
    const levels = outcome.judgedProjects
      .filter(
        ({ level, projects: judged }) => !failed.has(level) && !holds(judged),
      )
      .map(({ level }) => level);

    const notes = [
      ...(outcome.judgedProjects.length === 0 ? [NO_RULE_JUDGED] : []),
      ...(levels.length === 0
        ? []
        : [
            `Judged nothing at ${levels.join(", ")}, where there is no graph for ${projects.join(", ")}.`,
          ]),
    ];

    return {
      ...verdict,
      terminalOutput: [...notes, verdict.terminalOutput].join("\n").trim(),
    };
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
      configurationPath: this.pluginService.resolveConfigurationPath({
        configuration: args.options.configuration,
        workspaceRoot: args.workspaceRoot,
      }),
      dependencies: args.options.dependencies !== false,
      workspaceRoot: args.workspaceRoot,
      write: args.options.write === true,
    });
  }

  /**
   * Which projects a run covers: those named, else its own; a workspace `write` covers all. Never none.
   */
  public resolveSelection(args: {
    options: GateOptions;
    projectName: string | undefined;
  }): GateSelection {
    const projects = this.readNameList(args.options.projects);
    const tags = this.readNameList(args.options.tags);

    const writesWorkspace =
      args.options.write === true && args.options.workspace === true;

    if (projects.length > 0 || tags.length > 0 || writesWorkspace) {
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
  public reviewRun(run: MeasureRun): RunReview {
    const problem = this.describeProblem(run);

    if (problem !== undefined) {
      return { problem };
    }

    return run.boundaryOutcome === undefined
      ? { problem: "The codependix run made no boundary pass." }
      : { outcome: run.boundaryOutcome };
  }
}
