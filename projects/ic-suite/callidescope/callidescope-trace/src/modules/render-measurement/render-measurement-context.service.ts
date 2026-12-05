import { Injectable } from "@nestjs/common";

import { GraphDepthService } from "../graph/modules/measurement/graph-depth.service";
import { ComponentsService } from "../graph/modules/traversal/components.service";

import type { CallGraph, CondensedGraph } from "../graph/graph.types";
import type {
  MeasureRenderArguments,
  RenderMeasurementContext,
} from "./render-measurement.types";
import type { CallableId, RenderNode } from "@callidescope/core";

/** Builds the render-component graph context shared by each root measurement. */
@Injectable()
export class RenderMeasurementContextService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentsService: ComponentsService,
    private readonly graphDepthService: GraphDepthService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds a callable edge and registers both endpoints. */
  private addEdge(args: {
    callableIds: Set<CallableId>;
    from: CallableId;
    successors: Map<CallableId, Set<CallableId>>;
    to: CallableId;
  }): void {
    args.callableIds.add(args.from);
    args.callableIds.add(args.to);
    const successors = args.successors.get(args.from) ?? new Set();
    successors.add(args.to);
    args.successors.set(args.from, successors);
  }

  /** Builds the render-component graph and its existing cycle condensation. */
  private buildGraph(args: MeasureRenderArguments): {
    callableIds: Set<CallableId>;
    graph: CallGraph;
  } {
    const callableIds = new Set<CallableId>(args.templates.keys());
    const successors = new Map<CallableId, Set<CallableId>>();
    let syntheticId = 0;
    const collect = (
      nodes: readonly RenderNode[],
      ownerId: CallableId,
    ): void => {
      for (const node of nodes) {
        if (node.kind === "vendored-component" || node.targetId === undefined) {
          if (node.kind === "dom-element" || node.kind === "fragment") {
            collect(node.children, ownerId);
            continue;
          }

          const leafId = `\u0000render-leaf-${syntheticId}`;
          syntheticId += 1;
          this.addEdge({
            callableIds,
            from: ownerId,
            successors,
            to: leafId,
          });
          continue;
        }

        if (node.kind === "component") {
          this.addEdge({
            callableIds,
            from: ownerId,
            successors,
            to: node.targetId,
          });
          collect(node.children, node.targetId);
          continue;
        }

        collect(node.children, ownerId);
      }
    };

    for (const [componentId, template] of args.templates) {
      collect(template.roots, componentId);
    }

    const calleeIdsByCaller = new Map<CallableId, readonly CallableId[]>();
    const callerIdsByCallee = new Map<CallableId, CallableId[]>();

    for (const callableId of callableIds) {
      calleeIdsByCaller.set(callableId, [
        ...(successors.get(callableId) ?? new Set()),
      ]);
      callerIdsByCallee.set(callableId, []);
    }

    for (const [callerId, calleeIds] of calleeIdsByCaller) {
      for (const calleeId of calleeIds) {
        callerIdsByCallee.get(calleeId)?.push(callerId);
      }
    }

    return {
      callableIds,
      graph: {
        calleeIdsByCaller,
        callerIdsByCallee,
        edges: [],
        unresolvedCallerIds: new Set(),
        unresolvedCalls: [],
      },
    };
  }

  /** Names cycle members so the measurement uses the graph depth model. */
  private findCyclicCallables(args: {
    condensed: CondensedGraph;
    graph: CallGraph;
  }): Set<CallableId> {
    const cyclicCallableIds = new Set<CallableId>();

    for (const members of args.condensed.memberIdsByComponent) {
      if (members.length > 1) {
        for (const member of members) {
          cyclicCallableIds.add(member);
        }
        continue;
      }

      const [member] = members;

      if (
        member !== undefined &&
        (args.graph.calleeIdsByCaller.get(member) ?? []).includes(member)
      ) {
        cyclicCallableIds.add(member);
      }
    }

    return cyclicCallableIds;
  }

  // 🌎 Public Methods

  /** Creates the condensed graph, depth map, and per-call memo. */
  public buildContext(args: MeasureRenderArguments): RenderMeasurementContext {
    const { callableIds, graph } = this.buildGraph(args);
    const condensed = this.componentsService.condense({
      callableIds,
      graph,
    });
    const depths = this.graphDepthService.measure({ condensed, graph });
    const componentDepthByCallable = new Map<CallableId, number>();

    for (const [callableId, componentId] of condensed.componentIdByCallable) {
      const depth = depths.byComponent.at(componentId)?.depth;

      if (depth !== undefined) {
        componentDepthByCallable.set(callableId, depth);
      }
    }
    return {
      componentDepthByCallable,
      componentIdByCallable: condensed.componentIdByCallable,
      cyclicCallableIds: this.findCyclicCallables({ condensed, graph }),
      memo: new Map(),
      templates: args.templates,
    };
  }
}
