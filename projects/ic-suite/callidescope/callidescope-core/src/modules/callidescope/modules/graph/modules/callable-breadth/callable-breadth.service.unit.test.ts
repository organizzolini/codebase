import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildDiscoveredCallable } from "../../../../../../../testing";
import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";
import { CallableGraphService } from "../callable-graph/callable-graph.service";
import { GraphDepthService } from "../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../strongly-connected-components/strongly-connected-components.service";

import { CallableBreadthService } from "./callable-breadth.service";

import type {
  BreadthMeasurement,
  CallableBreadth,
} from "../callable-graph/callable-graph.types";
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
function measure(args: { ids: string[]; pairs: [string, string][] }): {
  breadthOf: (callableId: CallableId) => number;
  calleesOf: (callableId: CallableId) => readonly CallableId[];
  measurement: BreadthMeasurement;
} {
  const breadthService = new CallableBreadthService();
  const graph = new CallableGraphService(
    breadthService,
    new GraphDepthService(),
    new StronglyConnectedComponentsService(),
  ).indexEdges({
    edges: args.pairs.map(([from, to]) => edge(from, to)),
    unresolvedCalls: [],
  });
  const measurement = breadthService.measure({
    callableIds: args.ids,
    graph,
  });

  const read = (callableId: CallableId): CallableBreadth =>
    measurement.byCallable.get(callableId) ?? { breadth: 0, calleeIds: [] };

  return {
    breadthOf: (callableId) => read(callableId).breadth,
    calleesOf: (callableId) => read(callableId).calleeIds,
    measurement,
  };
}

describe(CallableBreadthService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallableBreadthService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(CallableBreadthService);
  });

  it("counts a leaf as zero", () => {
    const { breadthOf } = measure({ ids: ["a"], pairs: [] });

    expect(breadthOf("a")).toBe(0);
  });

  it("counts each distinct direct callee", () => {
    const { breadthOf } = measure({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["a", "c"],
      ],
    });

    expect(breadthOf("a")).toBe(2);
  });

  it("does not count a transitive callee", () => {
    const { breadthOf } = measure({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
      ],
    });

    expect(breadthOf("a")).toBe(1);
  });

  it("counts repeated calls to the same callee once", () => {
    const { breadthOf } = measure({
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["a", "b"],
      ],
    });

    expect(breadthOf("a")).toBe(1);
  });

  it("excludes a callable's call to itself", () => {
    const { breadthOf } = measure({
      ids: ["a"],
      pairs: [["a", "a"]],
    });

    expect(breadthOf("a")).toBe(0);
  });

  it("lists the distinct callees pushing a callable's breadth up", () => {
    const { calleesOf } = measure({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["a", "c"],
      ],
    });

    expect(calleesOf("a")).toStrictEqual(["b", "c"]);
  });

  it("measures nothing for an empty graph", () => {
    const { measurement } = measure({ ids: [], pairs: [] });

    expect(measurement.byCallable.size).toBe(0);
  });

  // 🔁 Direct calls

  it("names the direct callees and direct callers of one callable", () => {
    const breadthService = new CallableBreadthService();
    const graph = new CallableGraphService(
      breadthService,
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    ).indexEdges({
      edges: [edge("a", "b"), edge("c", "b")],
      unresolvedCalls: [],
    });
    const callablesById = new Map(
      ["a", "b", "c"].map((id) => [
        id,
        buildDiscoveredCallable({ displayName: id, id }),
      ]),
    );

    const directCalls = breadthService.describeDirectCalls({
      callablesById,
      graph,
      id: "b",
    });

    expect(directCalls.callees).toStrictEqual([]);
    expect(
      directCalls.callers.map((reference) => reference.displayName),
    ).toStrictEqual(["a", "c"]);
  });

  it("drops a direct call to a callable the collection never described", () => {
    const breadthService = new CallableBreadthService();
    const graph = new CallableGraphService(
      breadthService,
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    ).indexEdges({
      edges: [edge("a", "unknown")],
      unresolvedCalls: [],
    });
    const callablesById = new Map([
      ["a", buildDiscoveredCallable({ displayName: "a", id: "a" })],
    ]);

    const directCalls = breadthService.describeDirectCalls({
      callablesById,
      graph,
      id: "a",
    });

    expect(directCalls.callees).toStrictEqual([]);
  });

  it("returns nothing for a callable with no direct calls either way", () => {
    const breadthService = new CallableBreadthService();
    const graph = new CallableGraphService(
      breadthService,
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    ).indexEdges({
      edges: [],
      unresolvedCalls: [],
    });
    const callablesById = new Map([
      ["a", buildDiscoveredCallable({ displayName: "a", id: "a" })],
    ]);

    const directCalls = breadthService.describeDirectCalls({
      callablesById,
      graph,
      id: "a",
    });

    expect(directCalls).toStrictEqual({ callees: [], callers: [] });
  });
});
