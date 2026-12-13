import { Injectable } from "@nestjs/common";

import { GraphDepthService } from "../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../strongly-connected-components/strongly-connected-components.service";

import { CallableBreadthService } from "./modules/callable-breadth/callable-breadth.service";

import type { CallGraph } from "../../graph.types";
import type { EdgeCollection } from "../edges/edges.types";
import type {
  AssembleCallableEdgesArguments,
  AssembledCallableGraph,
} from "./callable-graph.types";
import type { CallableId } from "@callidescope/core";

/**
 * Indexes resolved call edges and derives callable cycle, depth, and breadth measurements.
 */
@Injectable()
export class CallableGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableBreadthService: CallableBreadthService,
    private readonly graphDepthService: GraphDepthService,
    private readonly stronglyConnectedComponentsService: StronglyConnectedComponentsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends a value to the list stored under a key. */
  private append(args: {
    index: Map<CallableId, CallableId[]>;
    key: CallableId;
    value: CallableId;
  }): void {
    const existing = args.index.get(args.key);

    if (existing === undefined) {
      args.index.set(args.key, [args.value]);
    } else if (!existing.includes(args.value)) {
      existing.push(args.value);
    }
  }

  // 🌎 Public Methods

  /** Indexes edges, condenses cycles, and measures callable breadth and depth. */
  public assemble(
    args: AssembleCallableEdgesArguments,
  ): AssembledCallableGraph {
    const callableIds = [...args.callableIds];
    const graph = this.indexEdges(args.edges);
    const directedGraph = { successorsByNode: graph.calleeIdsByCaller };
    const condensed = this.stronglyConnectedComponentsService.condense({
      graph: directedGraph,
      nodeIds: callableIds,
    });

    return {
      breadthMeasurement: this.callableBreadthService.measure({
        callableIds,
        graph,
      }),
      condensed,
      graph,
      measurement: this.graphDepthService.measure({
        condensed,
        graph: directedGraph,
        unresolvedNodeIds: graph.unresolvedCallerIds,
      }),
    };
  }

  /** Builds the two-way index over one run's edges. */
  public indexEdges(collection: EdgeCollection): CallGraph {
    const calleeIdsByCaller = new Map<CallableId, CallableId[]>();
    const callerIdsByCallee = new Map<CallableId, CallableId[]>();

    for (const edge of collection.edges) {
      // Self-edges are dropped: direct recursion is real, but as a graph edge
      // it only ever makes a one-member cycle that adds nothing a report can
      // act on, and it complicates every traversal that follows.
      if (edge.callerId === edge.calleeId) {
        continue;
      }

      this.append({
        index: calleeIdsByCaller,
        key: edge.callerId,
        value: edge.calleeId,
      });
      this.append({
        index: callerIdsByCallee,
        key: edge.calleeId,
        value: edge.callerId,
      });
    }

    return {
      calleeIdsByCaller,
      callerIdsByCallee,
      edges: collection.edges,
      unresolvedCallerIds: new Set(
        collection.unresolvedCalls.map((call) => call.callerId),
      ),
      unresolvedCalls: collection.unresolvedCalls,
    };
  }
}
