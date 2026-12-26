import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";
import { CallableBreadthService } from "../callable-breadth/callable-breadth.service";
import { CallableGraphService } from "../callable-graph/callable-graph.service";
import { StronglyConnectedComponentsService } from "../strongly-connected-components/strongly-connected-components.service";

import { GraphDepthService } from "./graph-depth.service";

import type { DepthMeasurement } from "../../graph.types";
import type { CallEdge } from "../edges/edges.types";
import type { CallableId } from "@callidescope/interface";

/** Builds an edge between two identifiers. */
function edge(from: string, to: string): CallEdge {
  return {
    calleeId: to,
    callerId: from,
    callSite: { column: 1, filePath: "example.ts", line: 1 },
    candidateCount: 1,
    resolution: "direct",
  };
}

/** Measures a graph described as `from -> to` pairs. */
function measure(args: {
  ids: string[];
  pairs: [string, string][];
  unresolvedCallerId?: string;
}): {
  depthOf: (callableId: CallableId) => number;
  measurement: DepthMeasurement;
  unresolvedAt: (callableId: CallableId) => boolean;
} {
  const stronglyConnectedComponentsService =
    new StronglyConnectedComponentsService();
  const depthService = new GraphDepthService();
  const callableGraphService = new CallableGraphService(
    new CallableBreadthService(),
    depthService,
    stronglyConnectedComponentsService,
  );
  const graph = callableGraphService.indexEdges({
    edges: args.pairs.map(([from, to]) => edge(from, to)),
    unresolvedCalls:
      args.unresolvedCallerId === undefined
        ? []
        : [
            {
              calleeText: "callback()",
              callerId: args.unresolvedCallerId,
              callSite: { column: 1, filePath: "example.ts", line: 1 },
              reason: "dynamic-value",
            },
          ],
  });
  const condensed = stronglyConnectedComponentsService.condense({
    graph: { successorsByNode: graph.calleeIdsByCaller },
    nodeIds: args.ids,
  });
  const measurement = depthService.measure({
    condensed,
    graph: { successorsByNode: graph.calleeIdsByCaller },
    unresolvedNodeIds: graph.unresolvedCallerIds,
  });

  const read = (
    callableId: CallableId,
  ): (typeof measurement.byComponent)[0] => {
    const componentId = condensed.componentIdByNode.get(callableId) ?? 0;

    return (
      measurement.byComponent[componentId] ?? {
        deepestSuccessor: undefined,
        depth: 0,
        reachesUnresolved: false,
      }
    );
  };

  return {
    depthOf: (callableId) => read(callableId).depth,
    measurement,
    unresolvedAt: (callableId) => read(callableId).reachesUnresolved,
  };
}

describe(GraphDepthService, () => {
  it("measures depth and unresolved nodes in a non-callable graph", () => {
    const root = Symbol("component");
    const leaf = Symbol("opaque component");
    const graph = {
      successorsByNode: new Map([
        [leaf, []],
        [root, [leaf]],
      ]),
    };
    const condensed = new StronglyConnectedComponentsService().condense({
      graph,
      nodeIds: [root, leaf],
    });
    const measurement = new GraphDepthService().measure({
      condensed,
      graph,
      unresolvedNodeIds: new Set([leaf]),
    });
    const rootDepth = measurement.byComponent.at(
      condensed.componentIdByNode.get(root) ?? -1,
    );

    expect(rootDepth).toMatchObject({ depth: 2, reachesUnresolved: true });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphDepthService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(GraphDepthService);
  });

  it("counts a leaf as one frame", () => {
    const { depthOf } = measure({ ids: ["a"], pairs: [] });

    expect(depthOf("a")).toBe(1);
  });

  it("counts a chain as one frame per hop", () => {
    const { depthOf } = measure({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
      ],
    });

    expect(depthOf("a")).toBe(3);
  });

  it("takes the deepest branch rather than the sum of branches", () => {
    const { depthOf } = measure({
      ids: ["a", "b", "c", "d"],
      pairs: [
        ["a", "b"],
        ["a", "c"],
        ["c", "d"],
      ],
    });

    expect(depthOf("a")).toBe(3);
  });

  it("counts a cycle's members once", () => {
    const { depthOf } = measure({
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(depthOf("a")).toBe(2);
  });

  it("measures the same depth for every member of a cycle", () => {
    const { depthOf } = measure({
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(depthOf("a")).toBe(depthOf("b"));
  });

  it("adds what hangs below a cycle to the cycle's own cost", () => {
    const { depthOf } = measure({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
        ["b", "c"],
      ],
    });

    expect(depthOf("a")).toBe(3);
  });

  it("propagates an unfollowable call up to everything above it", () => {
    const { unresolvedAt } = measure({
      ids: ["a", "b"],
      pairs: [["a", "b"]],
      unresolvedCallerId: "b",
    });

    expect(unresolvedAt("a")).toBe(true);
  });

  it("leaves a callable clean when nothing below it was unfollowable", () => {
    const { unresolvedAt } = measure({
      ids: ["a", "b"],
      pairs: [["a", "b"]],
    });

    expect(unresolvedAt("a")).toBe(false);
  });

  it("skips a successor the measurement does not hold", () => {
    const measurement = new GraphDepthService().measure({
      condensed: {
        componentIdByNode: new Map([["a", 0]]),
        memberIdsByComponent: [["a"]],
        successorsByComponent: [new Set([99])],
      },
      graph: { successorsByNode: new Map<string, readonly string[]>() },
    });

    expect(measurement.byComponent[0]?.depth).toBe(1);
  });

  it("treats a component with no successor list as a leaf", () => {
    const measurement = new GraphDepthService().measure({
      condensed: {
        componentIdByNode: new Map([["a", 0]]),
        memberIdsByComponent: [["a"]],
        successorsByComponent: [],
      },
      graph: { successorsByNode: new Map<string, readonly string[]>() },
    });

    expect(measurement.byComponent[0]?.depth).toBe(1);
  });

  it("measures nothing for an empty graph", () => {
    const { measurement } = measure({ ids: [], pairs: [] });

    expect(measurement.byComponent).toStrictEqual([]);
  });
});
