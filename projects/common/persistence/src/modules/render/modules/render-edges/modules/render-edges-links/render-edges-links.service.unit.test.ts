import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderEdgesCyclesService } from "../render-edges-cycles/render-edges-cycles.service";

import { RenderEdgesLinksService } from "./render-edges-links.service";

import type { GraphEdgeMetadata } from "../../../render-entities/render-entities.types";
import type { GraphEdgesEdge } from "../../render-edges.types";

/** An edge between two named nodes, without a label or weight. */
const edge = (source: string, target: string): GraphEdgesEdge => ({
  source,
  target,
});

/** The shape of a `@DirectedAcyclicGraph` entity's edges. */
const DIRECTED_ACYCLIC_GRAPH: Pick<GraphEdgeMetadata, "directed" | "kind"> = {
  directed: true,
  kind: "directed-acyclic-graph",
};

/** The shape of a directed `@Graph` entity's edges. */
const DIRECTED_GRAPH: Pick<GraphEdgeMetadata, "directed" | "kind"> = {
  directed: true,
  kind: "graph",
};

/** The shape of an undirected `@Graph` entity's edges. */
const UNDIRECTED_GRAPH: Pick<GraphEdgeMetadata, "directed" | "kind"> = {
  directed: false,
  kind: "graph",
};

/** The four edges of a diamond. */
const DIAMOND = [
  edge("A", "B"),
  edge("A", "C"),
  edge("B", "D"),
  edge("C", "D"),
];

describe(RenderEdgesLinksService, () => {
  let linksService: RenderEdgesLinksService;

  beforeAll(async () => {
    ({ instance: linksService } = await buildTestingModule(
      RenderEdgesLinksService,
      { providers: [RenderEdgesCyclesService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderEdgesLinksService, {
      providers: [RenderEdgesCyclesService],
    });

    expect(instance).toBeInstanceOf(RenderEdgesLinksService);
  });

  describe("buildEdgeGraph", () => {
    it("draws a diamond with its one root marked, nodes in first-seen order", () => {
      expect(
        linksService.buildEdgeGraph(DIAMOND, DIRECTED_ACYCLIC_GRAPH),
      ).toStrictEqual({
        directed: true,
        edges: DIAMOND,
        nodes: [
          { id: "A", label: "A", marker: "root" },
          { id: "B", label: "B" },
          { id: "C", label: "C" },
          { id: "D", label: "D" },
        ],
        warnings: [],
      });
    });

    it("carries an edge's label and weight onto the model", () => {
      const graph = linksService.buildEdgeGraph(
        [{ label: "needs", source: "A", target: "B", weight: 2.5 }],
        DIRECTED_ACYCLIC_GRAPH,
      );

      expect(graph.edges).toStrictEqual([
        { label: "needs", source: "A", target: "B", weight: 2.5 },
      ]);
    });

    it("warns once per cycle, naming its nodes", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("R", "A"), edge("A", "B"), edge("B", "A")],
        DIRECTED_ACYCLIC_GRAPH,
      );

      expect(graph.warnings).toStrictEqual([
        "Cycle among nodes A, B: a @DirectedAcyclicGraph must have no cycle",
      ]);
      expect(
        graph.nodes.filter(({ marker }) => marker === "root"),
      ).toStrictEqual([{ id: "R", label: "R", marker: "root" }]);
    });

    it("warns about a self-loop, and still roots its node when nothing else points at it", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("A", "A")],
        DIRECTED_ACYCLIC_GRAPH,
      );

      expect(graph.warnings).toStrictEqual([
        "Node A has an edge to itself: a @DirectedAcyclicGraph must have no cycle",
      ]);
      expect(graph.nodes).toStrictEqual([
        { id: "A", label: "A", marker: "root" },
      ]);
    });

    it("does not count a self-loop as an incoming edge, so its node stays a root", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("R", "R"), edge("R", "X")],
        DIRECTED_ACYCLIC_GRAPH,
      );

      expect(graph.nodes).toStrictEqual([
        { id: "R", label: "R", marker: "root" },
        { id: "X", label: "X" },
      ]);
    });

    it("still draws a @DirectedAcyclicGraph component with no root, without a start node", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("A", "B"), edge("B", "A")],
        DIRECTED_ACYCLIC_GRAPH,
      );

      expect(graph.nodes).toStrictEqual([
        { id: "A", label: "A" },
        { id: "B", label: "B" },
      ]);
      expect(graph.edges).toHaveLength(2);
    });

    it("draws no nodes for no edges", () => {
      expect(
        linksService.buildEdgeGraph([], DIRECTED_ACYCLIC_GRAPH),
      ).toStrictEqual({
        directed: true,
        edges: [],
        nodes: [],
        warnings: [],
      });
    });

    it("warns about no cycle of a @Graph, though it draws the cycle", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("A", "A"), edge("A", "B"), edge("B", "A")],
        DIRECTED_GRAPH,
      );

      expect(graph.warnings).toStrictEqual([]);
      expect(graph.edges).toHaveLength(3);
    });
  });

  describe("self-loops and undirected rows", () => {
    it("does not count a @Graph self-loop as an incoming edge, so the node it reaches is no root", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("Z", "Z"), edge("Z", "A")],
        DIRECTED_GRAPH,
      );

      expect(graph.nodes).toStrictEqual([
        { id: "Z", label: "Z", marker: "root" },
        { id: "A", label: "A" },
      ]);
    });

    it("draws an undirected link once, from its first row in sort order", () => {
      const graph = linksService.buildEdgeGraph(
        [
          { label: "first", source: "A", target: "B" },
          { label: "second", source: "B", target: "A" },
        ],
        UNDIRECTED_GRAPH,
      );

      expect(graph.edges).toStrictEqual([
        { label: "first", source: "A", target: "B" },
      ]);
    });
  });

  describe("linksOf", () => {
    it("links a directed edge from its source only", () => {
      const links = linksService.linksOf([edge("A", "B")], true);

      expect(links.directed).toBe(true);
      expect(linksService.childrenOf(links, "A")).toStrictEqual(["B"]);
      expect(linksService.childrenOf(links, "B")).toStrictEqual([]);
    });

    it("links an undirected edge both ways, and a self-loop to nothing", () => {
      const links = linksService.linksOf(
        [edge("A", "B"), edge("A", "A")],
        false,
      );

      expect(linksService.childrenOf(links, "A")).toStrictEqual(["B"]);
      expect(linksService.childrenOf(links, "B")).toStrictEqual(["A"]);
    });
  });

  describe("edgeKey", () => {
    it("names a directed edge by its ends in order", () => {
      expect(linksService.edgeKey(true, "A", "B")).not.toBe(
        linksService.edgeKey(true, "B", "A"),
      );
    });

    it("names an undirected edge the same from either end", () => {
      expect(linksService.edgeKey(false, "A", "B")).toBe(
        linksService.edgeKey(false, "B", "A"),
      );
    });
  });

  describe("reachableFrom", () => {
    it("reaches each node once, the roots included, and nothing behind them", () => {
      const links = linksService.linksOf(
        [edge("A", "B"), edge("B", "A"), edge("C", "A")],
        true,
      );

      expect(
        [...linksService.reachableFrom(["A"], links)].toSorted(),
      ).toStrictEqual(["A", "B"]);
    });

    it("reaches a hub's 200,000 children without overflowing the call stack", () => {
      const links = linksService.linksOf(
        Array.from({ length: 200_000 }, (_, index) =>
          edge("hub", `c${String(index)}`),
        ),
        true,
      );

      expect(linksService.reachableFrom(["hub"], links).size).toBe(200_001);
    });

    it("draws a directed @Graph cycle with no warning, rooting the smallest node of a component with no root", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("X", "Y"), edge("Y", "X")],
        DIRECTED_GRAPH,
      );

      expect(graph.warnings).toStrictEqual([]);
      expect(graph.nodes).toStrictEqual([
        { id: "X", label: "X", marker: "root" },
        { id: "Y", label: "Y" },
      ]);
    });

    it("roots a directed @Graph at its unpointed-at nodes, then reaches every node from one", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("R", "A"), edge("B", "C"), edge("C", "B"), edge("B", "A")],
        DIRECTED_GRAPH,
      );

      expect(graph.nodes).toStrictEqual([
        { id: "R", label: "R", marker: "root" },
        { id: "A", label: "A" },
        { id: "B", label: "B", marker: "root" },
        { id: "C", label: "C" },
      ]);
    });

    it("keeps an undirected @Graph undirected and roots each component at its smallest node", () => {
      const graph = linksService.buildEdgeGraph(
        [edge("B", "A"), edge("C", "D"), edge("D", "E")],
        UNDIRECTED_GRAPH,
      );

      expect(graph.directed).toBe(false);
      expect(graph.warnings).toStrictEqual([]);
      expect(graph.nodes).toStrictEqual([
        { id: "B", label: "B" },
        { id: "A", label: "A", marker: "root" },
        { id: "C", label: "C", marker: "root" },
        { id: "D", label: "D" },
        { id: "E", label: "E" },
      ]);
    });
  });
});
