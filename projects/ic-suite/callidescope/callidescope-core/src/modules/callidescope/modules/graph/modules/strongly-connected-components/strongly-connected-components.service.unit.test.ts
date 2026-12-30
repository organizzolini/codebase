import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";
import { CallableBreadthService } from "../callable-breadth/callable-breadth.service";
import { CallableGraphService } from "../callable-graph/callable-graph.service";
import { GraphDepthService } from "../graph-depth/graph-depth.service";

import { StronglyConnectedComponentsService } from "./strongly-connected-components.service";

import type { CondensedGraph } from "../../graph.types";
import type { CallEdge } from "../edges/edges.types";

/** Condenses a graph described as `from -> to` pairs. */
function condense(args: {
  ids: string[];
  pairs: [string, string][];
}): CondensedGraph {
  const stronglyConnectedComponentsService =
    new StronglyConnectedComponentsService();
  const callableGraphService = new CallableGraphService(
    new CallableBreadthService(),
    new GraphDepthService(),
    stronglyConnectedComponentsService,
  );
  const graph = callableGraphService.indexEdges({
    edges: args.pairs.map(([from, to]) => edge(from, to)),
    unresolvedCalls: [],
  });

  return stronglyConnectedComponentsService.condense({
    graph: { successorsByNode: graph.calleeIdsByCaller },
    nodeIds: args.ids,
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

describe(StronglyConnectedComponentsService, () => {
  it("condenses graph nodes that are not callable identifiers", () => {
    const first = Symbol("first");
    const second = Symbol("second");
    const condensed = new StronglyConnectedComponentsService().condense({
      graph: {
        successorsByNode: new Map([
          [first, [second]],
          [second, [first]],
        ]),
      },
      nodeIds: [first, second],
    });

    expect(condensed.memberIdsByComponent).toStrictEqual([[first, second]]);
    expect(condensed.componentIdByNode).toStrictEqual(
      new Map([
        [first, 0],
        [second, 0],
      ]),
    );
  });

  it("breaks a depth tie the same way, wherever a walk entered a cycle", () => {
    const pairs: [string, string][] = [
      ["a", "b"],
      ["b", "a"],
      ["a", "x"],
      ["b", "y"],
    ];
    const chosen = ["a", "b"].map((entered) => {
      const condensed = condense({ ids: [entered, "a", "b", "x", "y"], pairs });
      const cycle = condensed.componentIdByNode.get("a") ?? 0;
      const { byComponent } = new GraphDepthService().measure({
        condensed,
        graph: { successorsByNode: new Map<string, string[]>() },
      });
      const deepest = byComponent[cycle]?.deepestSuccessor ?? 0;

      return condensed.memberIdsByComponent[deepest];
    });

    expect(chosen).toStrictEqual([["x"], ["x"]]);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      StronglyConnectedComponentsService,
      {
        imports: [...ANALYSIS_MODULES],
      },
    );

    expect(instance).toBeInstanceOf(StronglyConnectedComponentsService);
  });

  it("gives every callable in an acyclic graph its own component", () => {
    const condensed = condense({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
      ],
    });

    expect(condensed.memberIdsByComponent).toHaveLength(3);
  });

  it("collapses mutual recursion into one component", () => {
    const condensed = condense({
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(condensed.memberIdsByComponent).toHaveLength(1);
    expect(condensed.memberIdsByComponent[0]).toHaveLength(2);
  });

  it("collapses a three-way cycle into one component", () => {
    const condensed = condense({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
        ["c", "a"],
      ],
    });

    expect(condensed.memberIdsByComponent[0]).toHaveLength(3);
  });

  it("emits components so every successor comes first", () => {
    const condensed = condense({
      ids: ["a", "b", "c", "d"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
        ["c", "d"],
      ],
    });

    condensed.successorsByComponent.forEach((successors, componentId) => {
      for (const successor of successors) {
        expect(successor).toBeLessThan(componentId);
      }
    });
  });

  it("does not make a component its own successor", () => {
    const condensed = condense({
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(condensed.successorsByComponent[0]?.has(0)).toBe(false);
  });

  it("visits a callable nothing points at", () => {
    const condensed = condense({ ids: ["a", "b"], pairs: [] });

    expect(condensed.componentIdByNode.size).toBe(2);
  });

  it("ignores a callee no component claims", () => {
    const stronglyConnectedComponentsService =
      new StronglyConnectedComponentsService();
    const graph = new CallableGraphService(
      new CallableBreadthService(),
      new GraphDepthService(),
      stronglyConnectedComponentsService,
    ).indexEdges({
      edges: [edge("a", "unknown")],
      unresolvedCalls: [],
    });

    const successors = stronglyConnectedComponentsService.buildSuccessors({
      componentIdByNode: new Map([["a", 0]]),
      graph: { successorsByNode: graph.calleeIdsByCaller },
      memberIdsByComponent: [["a"]],
    });

    expect(successors[0]?.size).toBe(0);
  });

  it("keeps a cycle separate from what hangs below it", () => {
    const condensed = condense({
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
        ["b", "c"],
      ],
    });

    const cycle = condensed.memberIdsByComponent.find(
      (members) => members.length > 1,
    );

    expect(cycle).toHaveLength(2);
    expect(cycle).not.toContain("c");
  });
});
