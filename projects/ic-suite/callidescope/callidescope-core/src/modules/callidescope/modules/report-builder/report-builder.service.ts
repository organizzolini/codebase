import { Injectable } from "@nestjs/common";

import { CallablePathsService } from "../../../graph/modules/callable-depth/modules/callable-paths/callable-paths.service";
import { SignaturesService } from "../../../signatures/signatures.service";

import { MINIMUM_STACK_FRAMES } from "./report-builder.constants";

import type { ProjectProgram } from "../../../program/program.types";
import type { BuildProjectReportsArguments } from "./report-builder.types";
import type {
  CallableBreadthReport,
  CallGraphSummary,
  CallStack,
  ProjectReport,
  ReactResult,
} from "@callidescope/interface";

/**
 * Builds one report per traced project from the run's graph and measurements.
 *
 * A project's README section should describe that project, not the workspace it
 * sits in, so everything is keyed on the owning project of the entry point or callable.
 */
@Injectable()
export class ReportBuilderService {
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
}
