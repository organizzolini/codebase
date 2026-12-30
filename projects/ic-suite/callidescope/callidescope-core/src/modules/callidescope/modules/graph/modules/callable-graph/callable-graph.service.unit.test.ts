import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";
import { CallableBreadthService } from "../callable-breadth/callable-breadth.service";
import { GraphDepthService } from "../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../strongly-connected-components/strongly-connected-components.service";

import { CallableGraphService } from "./callable-graph.service";

import type { CallEdge } from "../edges/edges.types";
import type { AssembledCallableGraph } from "./callable-graph.types";

/** Assembles a callable graph from ids and edges. */
function assemblePairs(args: {
  ids: readonly string[];
  pairs: readonly [string, string][];
}): AssembledCallableGraph {
  const subject = new CallableGraphService(
    new CallableBreadthService(),
    new GraphDepthService(),
    new StronglyConnectedComponentsService(),
  );

  return subject.assemble({
    callableIds: args.ids,
    edges: {
      edges: args.pairs.map(([from, to]) => edge(from, to)),
      unresolvedCalls: [],
    },
  });
}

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

describe(CallableGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallableGraphService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(CallableGraphService);
  });

  const subject = new CallableGraphService(
    new CallableBreadthService(),
    new GraphDepthService(),
    new StronglyConnectedComponentsService(),
  );

  it("indexes callees by their caller", () => {
    const graph = subject.indexEdges({
      edges: [edge("a", "b"), edge("a", "c")],
      unresolvedCalls: [],
    });

    expect(graph.calleeIdsByCaller.get("a")).toStrictEqual(["b", "c"]);
  });

  it("indexes callers by their callee", () => {
    const graph = subject.indexEdges({
      edges: [edge("a", "c"), edge("b", "c")],
      unresolvedCalls: [],
    });

    expect(graph.callerIdsByCallee.get("c")).toStrictEqual(["a", "b"]);
  });

  it("records a repeated call between two callables only once", () => {
    const graph = subject.indexEdges({
      edges: [edge("a", "b"), edge("a", "b")],
      unresolvedCalls: [],
    });

    expect(graph.calleeIdsByCaller.get("a")).toStrictEqual(["b"]);
  });

  it("drops a self-edge rather than making a one-member cycle", () => {
    const graph = subject.indexEdges({
      edges: [edge("a", "a")],
      unresolvedCalls: [],
    });

    expect(graph.calleeIdsByCaller.get("a")).toBeUndefined();
  });

  it("keeps every edge in the flat list, self-edges included", () => {
    const graph = subject.indexEdges({
      edges: [edge("a", "a"), edge("a", "b")],
      unresolvedCalls: [],
    });

    expect(graph.edges).toHaveLength(2);
  });

  it("collects the callers holding a call it could not follow", () => {
    const graph = subject.indexEdges({
      edges: [],
      unresolvedCalls: [
        {
          calleeText: "callback()",
          callerId: "a",
          callSite: { column: 1, filePath: "example.ts", line: 2 },
          reason: "dynamic-value",
        },
      ],
    });

    expect(graph.unresolvedCallerIds.has("a")).toBe(true);
  });

  it("condenses a cycle and measures callable breadth and depth", () => {
    const assembled = assemblePairs({
      ids: ["entry", "ping", "pong", "leaf"],
      pairs: [
        ["entry", "ping"],
        ["entry", "leaf"],
        ["ping", "pong"],
        ["pong", "ping"],
      ],
    });

    expect(
      assembled.condensed.memberIdsByComponent.some(
        (members) => members.length > 1,
      ),
    ).toBe(true);
    expect(assembled.breadthMeasurement.byCallable.get("entry")?.breadth).toBe(
      2,
    );
    expect(
      Math.max(...assembled.measurement.byComponent.map((item) => item.depth)),
    ).toBe(3);
  });
});
