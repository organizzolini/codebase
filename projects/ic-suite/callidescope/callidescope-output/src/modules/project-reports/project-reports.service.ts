import { CallablePathsService, SignaturesService } from "@callidescope/trace";
import { Injectable } from "@nestjs/common";

import { MINIMUM_STACK_FRAMES } from "./project-reports.constants";

import type {
  BuildProjectReportsArguments,
  FindOwnedFindingsArguments,
  OwnedFindings,
} from "./project-reports.types";
import type {
  ProjectLimits,
  ProjectLimitsLookup,
} from "@callidescope/configuration";
import type {
  CallableBreadthReport,
  CallGraphSummary,
  CallStack,
  DeepStackFinding,
  ProjectReport,
  ReactResult,
  WideCallableFinding,
} from "@callidescope/interface";
import type { ProjectProgram } from "@callidescope/trace";

/**
 * Scopes a run's findings to the project each one came from.
 *
 * A project's README section should describe that project, not the workspace it
 * sits in, so everything is keyed on the owning project of the entry point or callable.
 */
@Injectable()
export class ProjectReportsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callablePathsService: CallablePathsService,
    private readonly signaturesService: SignaturesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds every callable's breadth, grouped by project. */
  private buildCallableBreadths(
    args: BuildProjectReportsArguments,
  ): Map<string, CallableBreadthReport[]> {
    const byProject = new Map<string, CallableBreadthReport[]>();

    let current: ProjectProgram | undefined;

    for (const [callableId, callable] of args.callablesById) {
      if (callable.projectProgram !== current) {
        // Callables arrive grouped by project, so the last one's checker is finished.
        current?.release();
        current = callable.projectProgram;
      }

      const measured = args.breadthMeasurement.byCallable.get(callableId);

      if (measured === undefined || measured.breadth === 0) {
        continue;
      }

      const callees = measured.calleeIds.flatMap((calleeId) => {
        const callee = args.callablesById.get(calleeId);

        return callee === undefined
          ? []
          : [{ displayName: callee.node.displayName, id: calleeId }];
      });

      const reports = byProject.get(callable.node.projectName) ?? [];

      reports.push({
        breadth: measured.breadth,
        callees,
        displayName: callable.node.displayName,
        id: callableId,
        location: callable.node.location,
        signature: callable.projectProgram.withChecker((checker) =>
          this.signaturesService.read({
            checker,
            declaration: callable.declaration,
          }),
        ),
      });
      byProject.set(callable.node.projectName, reports);
    }

    return byProject;
  }

  /** Builds every stack that makes at least one call, deepest first. */
  private buildStacks(
    args: BuildProjectReportsArguments,
  ): Map<string, CallStack[]> {
    const byProject = new Map<string, CallStack[]>();

    // Every frame's text first, a program at a time: building frames as stacks
    // are met would wake each project's checker and keep them all alive.
    this.callablePathsService.prepareText(
      args.entryPoints.entryPoints.flatMap((entryPoint) =>
        this.callablePathsService
          .listDeepestPath({
            callablesById: args.callablesById,
            condensed: args.condensed,
            entryPointId: entryPoint.callableId,
            measurement: args.measurement,
          })
          .map(({ callable }) => callable),
      ),
    );

    for (const entryPoint of args.entryPoints.entryPoints) {
      const callable = args.callablesById.get(entryPoint.callableId);
      const measured =
        callable === undefined
          ? undefined
          : this.readDepth({
              callableId: entryPoint.callableId,
              condensed: args.condensed,
              measurement: args.measurement,
            });

      if (callable === undefined || measured === undefined) {
        continue;
      }

      const frames = this.callablePathsService.buildDeepestPath({
        callablesById: args.callablesById,
        condensed: args.condensed,
        entryPointId: entryPoint.callableId,
        measurement: args.measurement,
      });

      if (frames.length < MINIMUM_STACK_FRAMES) {
        continue;
      }

      const stacks = byProject.get(callable.node.projectName) ?? [];

      stacks.push({
        depth: measured.depth,
        entryPointKind: entryPoint.kind,
        frames,
        isLowerBound: measured.reachesUnresolved,
      });
      byProject.set(callable.node.projectName, stacks);
    }

    return byProject;
  }

  /** Counts what one project contributed to the graph. */
  private buildSummary(args: {
    callablesById: BuildProjectReportsArguments["callablesById"];
    fileCount: number;
    graph: BuildProjectReportsArguments["graph"];
    projectName: string;
    stacks: readonly CallStack[];
  }): CallGraphSummary {
    const owned = new Set<string>();

    for (const [callableId, callable] of args.callablesById) {
      if (callable.node.projectName === args.projectName) {
        owned.add(callableId);
      }
    }

    return {
      callableCount: owned.size,
      cyclicComponentCount: args.stacks.filter((stack) =>
        stack.frames.some((frame) => frame.isCycle),
      ).length,
      edgeCount: args.graph.edges.filter((edge) => owned.has(edge.callerId))
        .length,
      entryPointCount: args.stacks.length,
      fileCount: args.fileCount,
      maximumDepth: args.stacks.reduce(
        (deepest, stack) => Math.max(deepest, stack.depth),
        0,
      ),
      projectCount: 1,
      unresolvedCallCount: args.graph.unresolvedCalls.filter((call) =>
        owned.has(call.callerId),
      ).length,
    };
  }

  /** Counts React results by the declaring project of their root component. */
  private countReactResultsByProject(args: {
    callablesById: BuildProjectReportsArguments["callablesById"];
    reactResults: readonly ReactResult[];
  }): Map<string, number> {
    const counts = new Map<string, number>();

    for (const finding of args.reactResults) {
      const callable = args.callablesById.get(finding.rootId);

      if (callable?.node.projectName !== finding.projectName) {
        continue;
      }

      counts.set(
        finding.projectName,
        (counts.get(finding.projectName) ?? 0) + 1,
      );
    }

    return counts;
  }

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

  /** Reads the depth measured for one callable, or nothing if unmeasured. */
  private readDepth(args: {
    callableId: string;
    condensed: BuildProjectReportsArguments["condensed"];
    measurement: BuildProjectReportsArguments["measurement"];
  }): undefined | { depth: number; reachesUnresolved: boolean } {
    const componentId = args.condensed.componentIdByNode.get(args.callableId);

    if (componentId === undefined) {
      return undefined;
    }

    const measured = args.measurement.byComponent[componentId];

    return measured === undefined
      ? undefined
      : {
          depth: measured.depth,
          reachesUnresolved: measured.reachesUnresolved,
        };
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

  /** Builds one report per project, in the order the projects were traced. */
  public build(args: BuildProjectReportsArguments): ProjectReport[] {
    const stacksByProject = this.buildStacks(args);
    const callableBreadthsByProject = this.buildCallableBreadths(args);
    const reactResultCounts = this.countReactResultsByProject({
      callablesById: args.callablesById,
      reactResults: args.reactResults ?? [],
    });

    return args.projectNames.map((projectName) => {
      const stacks = (stacksByProject.get(projectName) ?? []).toSorted(
        (first, second) => second.depth - first.depth,
      );
      const reactResultCount = reactResultCounts.get(projectName);

      return {
        callableBreadths: (
          callableBreadthsByProject.get(projectName) ?? []
        ).toSorted((first, second) => second.breadth - first.breadth),
        ...(reactResultCount === undefined ? {} : { reactResultCount }),
        projectName,
        stacks,
        summary: this.buildSummary({
          callablesById: args.callablesById,
          fileCount: args.fileCountByProject.get(projectName) ?? 0,
          graph: args.graph,
          projectName,
          stacks,
        }),
      };
    });
  }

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
