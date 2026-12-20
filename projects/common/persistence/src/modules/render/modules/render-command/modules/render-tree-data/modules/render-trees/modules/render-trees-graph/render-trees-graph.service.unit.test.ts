import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "../../../../../../../render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "../../../../../../../render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "../../../../../../../render-mermaid/render-mermaid.service";

import { RenderTreesGraphService } from "./render-trees-graph.service";

import type { GraphModel } from "../../../../../../../render-mermaid/render-mermaid.types";
import type { GraphTreeLimits, GraphTreeRow } from "../../render-trees.types";

describe(RenderTreesGraphService, () => {
  let graphService: RenderTreesGraphService;

  beforeAll(async () => {
    ({ instance: graphService } = await buildTestingModule(
      RenderTreesGraphService,
      {
        providers: [
          RenderMermaidService,
          RenderMermaidFlowchartService,
          RenderMermaidSectionsService,
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderTreesGraphService, {
      providers: [
        RenderMermaidService,
        RenderMermaidFlowchartService,
        RenderMermaidSectionsService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderTreesGraphService);
  });

  /** The graph a tree's rows draw once the limits cap it. */
  const capped = (
    rows: readonly GraphTreeRow[],
    limits: GraphTreeLimits,
  ): GraphModel =>
    graphService.limitTreeGraph(graphService.buildTreeGraph(rows), limits);

  describe("requireTreeMetadata", () => {
    it("returns the value a tree's metadata holds", () => {
      expect(graphService.requireTreeMetadata("closure-table", "missing")).toBe(
        "closure-table",
      );
    });

    it("throws the message when the metadata is missing", () => {
      expect(() =>
        graphService.requireTreeMetadata(undefined, "no path column"),
      ).toThrow("no path column");
    });
  });

  describe("a node with several parents", () => {
    const ROWS: GraphTreeRow[] = [
      { id: "a", label: "A", parentId: undefined },
      { id: "b", label: "B", parentId: undefined },
      { id: "c", label: "C", otherParentIds: ["b"], parentId: "a" },
    ];

    it("draws an edge from each parent to the one node, and marks only the rows without a parent as roots", () => {
      const graph = graphService.buildTreeGraph(ROWS);

      expect(graph.edges).toStrictEqual([
        { source: "a", target: "c" },
        { source: "b", target: "c" },
      ]);
      expect(graph.nodes.map(({ marker }) => marker)).toStrictEqual([
        "root",
        "root",
        undefined,
      ]);
    });

    it("keeps every parent of a match, and the subtree below each parent's match", () => {
      expect(
        [...graphService.matchedAncestors(ROWS, new Set(["c"]))].toSorted(),
      ).toStrictEqual(["a", "b", "c"]);
      expect(
        [...graphService.matchedSubtrees(ROWS, new Set(["b"]))].toSorted(),
      ).toStrictEqual(["b", "c"]);
    });

    it("pages a root with the node it shares", () => {
      const page = graphService.pageTreeRows(ROWS, { limit: 1, page: 2 });

      expect(page.rows.map(({ id }) => id)).toStrictEqual(["b", "c"]);
    });

    it("shows the node under both parents when the caps leave them", () => {
      const graph = capped(ROWS, { truncateBreadth: 5, truncateDepth: 5 });

      expect(graph.edges).toHaveLength(2);
    });
  });

  describe("buildTreeGraph", () => {
    it("draws each parent-to-child edge and marks rows without a parent as roots", () => {
      const graph = graphService.buildTreeGraph([
        { id: "1", label: "Work", parentId: undefined },
        { id: "2", label: "Errands", parentId: undefined },
        { id: "3", label: "Email", parentId: "1" },
      ]);

      expect(graph).toStrictEqual({
        directed: true,
        edges: [{ source: "1", target: "3" }],
        nodes: [
          { id: "1", label: "Work", marker: "root" },
          { id: "2", label: "Errands", marker: "root" },
          { id: "3", label: "Email" },
        ],
        warnings: [],
      });
    });

    it("draws a row whose parent no row has as a root, with a warning", () => {
      const graph = graphService.buildTreeGraph([
        { id: "7", label: "Orphan", parentId: "9" },
      ]);

      expect(graph.nodes).toStrictEqual([
        { id: "7", label: "Orphan", marker: "root" },
      ]);
      expect(graph.edges).toStrictEqual([]);
      expect(graph.warnings).toStrictEqual([
        "Node 7 names parent 9, which no row has; drawn as a root",
      ]);
    });
  });

  describe("buildTreeGraph with limits", () => {
    const rows = [
      { id: "1", label: "Work", parentId: undefined },
      { id: "2", label: "Email", parentId: "1" },
      { id: "3", label: "Meetings", parentId: "1" },
      { id: "4", label: "Inbox", parentId: "2" },
      { id: "5", label: "Errands", parentId: undefined },
    ];

    it("draws every level and child when no limit is given", () => {
      expect(capped(rows, {})).toStrictEqual(graphService.buildTreeGraph(rows));
    });

    it("draws every level and child when each limit is above the tree", () => {
      expect(
        capped(rows, { truncateBreadth: 10, truncateDepth: 10 }),
      ).toStrictEqual(graphService.buildTreeGraph(rows));
    });

    it("stops at --truncate-depth 1, leaving only the roots and one truncation under each with children", () => {
      const graph = capped(rows, { truncateDepth: 1 });

      expect(graph).toStrictEqual({
        directed: true,
        edges: [{ source: "1", target: "1/more" }],
        nodes: [
          { id: "1", label: "Work", marker: "root" },
          { id: "5", label: "Errands", marker: "root" },
          { id: "1/more", label: "… 2 more", marker: "truncation" },
        ],
        warnings: ["Node 1 hides 2 children beyond --truncate-depth 1"],
      });
    });

    it("keeps the levels through --truncate-depth and truncates the children below", () => {
      const graph = capped(rows, { truncateDepth: 2 });

      expect(graph.nodes).toStrictEqual([
        { id: "1", label: "Work", marker: "root" },
        { id: "2", label: "Email" },
        { id: "3", label: "Meetings" },
        { id: "5", label: "Errands", marker: "root" },
        { id: "2/more", label: "… 1 more", marker: "truncation" },
      ]);
      expect(graph.edges).toStrictEqual([
        { source: "1", target: "2" },
        { source: "1", target: "3" },
        { source: "2", target: "2/more" },
      ]);
      expect(graph.warnings).toStrictEqual([
        "Node 2 hides 1 child beyond --truncate-depth 2",
      ]);
    });

    it("shows the first --truncate-breadth children under a node and truncates the rest", () => {
      const graph = capped(rows, { truncateBreadth: 1 });

      expect(graph.nodes).toStrictEqual([
        { id: "1", label: "Work", marker: "root" },
        { id: "2", label: "Email" },
        { id: "4", label: "Inbox" },
        { id: "5", label: "Errands", marker: "root" },
        { id: "1/more", label: "… 1 more", marker: "truncation" },
      ]);
      expect(graph.edges).toStrictEqual([
        { source: "1", target: "2" },
        { source: "2", target: "4" },
        { source: "1", target: "1/more" },
      ]);
      expect(graph.warnings).toStrictEqual([
        "Node 1 hides 1 child beyond --truncate-breadth 1",
      ]);
    });

    it("applies both limits together, truncating breadth above and depth below", () => {
      const graph = capped(rows, { truncateBreadth: 1, truncateDepth: 2 });

      expect(graph.nodes).toStrictEqual([
        { id: "1", label: "Work", marker: "root" },
        { id: "2", label: "Email" },
        { id: "5", label: "Errands", marker: "root" },
        { id: "1/more", label: "… 1 more", marker: "truncation" },
        { id: "2/more", label: "… 1 more", marker: "truncation" },
      ]);
      expect(graph.edges).toStrictEqual([
        { source: "1", target: "2" },
        { source: "1", target: "1/more" },
        { source: "2", target: "2/more" },
      ]);
      expect(graph.warnings).toStrictEqual([
        "Node 1 hides 1 child beyond --truncate-breadth 1",
        "Node 2 hides 1 child beyond --truncate-depth 2",
      ]);
    });

    it("never caps the roots with --truncate-breadth", () => {
      const graph = capped(
        [
          { id: "a", label: "A", parentId: undefined },
          { id: "b", label: "B", parentId: undefined },
          { id: "c", label: "C", parentId: undefined },
        ],
        { truncateBreadth: 1 },
      );

      expect(graph.nodes.map(({ id }) => id)).toStrictEqual(["a", "b", "c"]);
      expect(graph.warnings).toStrictEqual([]);
    });

    it("keeps a cycle, which no root reaches, drawn as it was by any limit", () => {
      const graph = capped(
        [
          { id: "7", label: "A", parentId: "8" },
          { id: "8", label: "B", parentId: "7" },
          { id: "9", label: "R", parentId: undefined },
        ],
        { truncateDepth: 1 },
      );

      expect(graph.nodes).toStrictEqual([
        { id: "7", label: "A" },
        { id: "8", label: "B" },
        { id: "9", label: "R", marker: "root" },
      ]);
      expect(graph.edges).toStrictEqual([
        { source: "8", target: "7" },
        { source: "7", target: "8" },
      ]);
    });

    it("caps a root with 20,000 children at its first two, in row order", () => {
      const rows: GraphTreeRow[] = [
        { id: "1", label: "Work", parentId: undefined },
        ...Array.from({ length: 20_000 }, (_, index) => ({
          id: `c${String(index)}`,
          label: `Child ${String(index)}`,
          parentId: "1",
        })),
      ];

      const graph = capped(rows, { truncateBreadth: 2 });

      expect(graph.nodes.map(({ id }) => id)).toStrictEqual([
        "1",
        "c0",
        "c1",
        "1/more",
      ]);
      expect(graph.nodes.at(-1)).toStrictEqual({
        id: "1/more",
        label: "… 19998 more",
        marker: "truncation",
      });
    });

    it("gives each truncation node an id no row already uses", () => {
      const graph = capped(
        [
          { id: "1", label: "Work", parentId: undefined },
          { id: "2", label: "Email", parentId: "1" },
          { id: "1/more", label: "Odd", parentId: "1" },
        ],
        { truncateBreadth: 1 },
      );

      const ids = graph.nodes.map(({ id }) => id);

      expect(new Set(ids).size).toBe(ids.length);
      expect(graph.nodes.at(-1)).toStrictEqual({
        id: "1/more-2",
        label: "… 1 more",
        marker: "truncation",
      });
    });
  });
});
