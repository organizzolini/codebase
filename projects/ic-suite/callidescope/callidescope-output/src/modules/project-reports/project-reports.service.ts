import { Injectable } from "@nestjs/common";

import type {
  FindOwnedFindingsArguments,
  OwnedFindings,
} from "./project-reports.types";
import type {
  DeepStackFinding,
  ProjectLimits,
  ProjectLimitsLookup,
  ProjectReport,
  WideCallableFinding,
} from "@callidescope/interface";

/**
 * Picks the findings each project owns, judged against that project's own limits.
 */
@Injectable()
export class ProjectReportsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Picks the stacks one project's own depth limit fails on. */
  private findProjectDeepStacks(args: {
    limit: number;
    report: ProjectReport;
  }): DeepStackFinding[] {
    return args.report.stacks
      .filter((stack) => stack.depth > args.limit)
      .map((stack): DeepStackFinding => ({
        ...stack,
        limit: args.limit,
        metric: "depth",
        value: stack.depth,
      }));
  }

  /** Picks the callables one project's own breadth limit fails on. */
  private findProjectWideCallables(args: {
    limit: number;
    report: ProjectReport;
  }): WideCallableFinding[] {
    return args.report.callableBreadths
      .filter((breadth) => breadth.breadth > args.limit)
      .map((breadth): WideCallableFinding => ({
        ...breadth,
        isLowerBound: false,
        limit: args.limit,
        metric: "breadth",
        value: breadth.breadth,
      }));
  }

  /**
   * Reads the limits one project is judged against, falling back to the workspace's for a project
   * the lookup does not name.
   */
  private readProjectLimits(args: {
    limits: ProjectLimitsLookup;
    projectName: string;
  }): ProjectLimits {
    return args.limits.byProject.get(args.projectName) ?? args.limits.workspace;
  }

  // 🌎 Public Methods

  /**
   * Picks the stacks a run should fail on, deepest first, each judged against its owning project's
   * own limit.
   */
  public findDeepStacks(args: {
    limits: ProjectLimitsLookup;
    reports: readonly ProjectReport[];
  }): DeepStackFinding[] {
    return args.reports
      .flatMap((report) =>
        this.findProjectDeepStacks({
          limit: this.readProjectLimits({
            limits: args.limits,
            projectName: report.projectName,
          }).maximumCallableDepth,
          report,
        }),
      )
      .toSorted((first, second) => second.depth - first.depth);
  }

  /**
   * Picks the findings a named set of projects owns, and nothing else. A named project with no
   * reports contributes nothing.
   */
  public findOwnedFindings(args: FindOwnedFindingsArguments): OwnedFindings {
    const reports = args.reports.filter((report) =>
      args.projectNames.includes(report.projectName),
    );
    const reportedProjectNames = new Set(
      args.reports.map((report) => report.projectName),
    );
    const reactResults = (args.reactResults ?? []).filter((finding) => {
      return (
        reportedProjectNames.has(finding.projectName) &&
        args.projectNames.includes(finding.projectName)
      );
    });

    return {
      deepStacks: this.findDeepStacks({ limits: args.limits, reports }),
      ...(reactResults.length === 0 ? {} : { reactResults }),
      wideCallables: this.findWideCallables({ limits: args.limits, reports }),
    };
  }

  /**
   * Picks the named projects a run opened no file of its own from, judged by their file count
   * rather than callables.
   */
  public findUnreadProjects(args: {
    /** The projects entitled to fail on what they own. */
    projectNames: readonly string[];
    reports: readonly ProjectReport[];
  }): string[] {
    return args.projectNames.filter(
      (projectName) =>
        (args.reports.find((report) => report.projectName === projectName)
          ?.summary.fileCount ?? 0) === 0,
    );
  }

  /**
   * Picks the callables a run should fail on, widest first, each judged by its declaring project.
   * No breadth limit means none fails.
   */
  public findWideCallables(args: {
    limits: ProjectLimitsLookup;
    reports: readonly ProjectReport[];
  }): WideCallableFinding[] {
    return args.reports
      .flatMap((report) =>
        this.findProjectWideCallables({
          limit:
            this.readProjectLimits({
              limits: args.limits,
              projectName: report.projectName,
            }).maximumCallableBreadth ?? Infinity,
          report,
        }),
      )
      .toSorted((first, second) => second.breadth - first.breadth);
  }
}
