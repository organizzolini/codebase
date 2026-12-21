import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderMermaidFlowchartService } from "../../../../../../../render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "../../../../../../../render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "../../../../../../../render-mermaid/render-mermaid.service";

import { RenderTreesGraphService } from "./render-trees-graph.service";

import type { GraphTreeRow } from "../../render-trees.types";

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

  describe("filter keeping", () => {
    const ROWS: GraphTreeRow[] = [
      { id: "1", label: "Work", parentId: undefined },
      { id: "2", label: "Email", parentId: "1" },
      { id: "4", label: "Inbox", parentId: "2" },
      { id: "3", label: "Meetings", parentId: "1" },
      { id: "5", label: "Errands", parentId: undefined },
    ];

    /** The rows a filter keeps: each match, its ancestors, and its subtree. */
    const keep = (
      rows: readonly GraphTreeRow[],
      matches: ReadonlySet<string>,
    ): GraphTreeRow[] =>
      graphService.keepRowsIn(
        rows,
        new Set([
          ...graphService.matchedAncestors(rows, matches),
          ...graphService.matchedSubtrees(rows, matches),
        ]),
      );

    it("keeps each match and every ancestor of it, dropping the rest", () => {
      expect(keep(ROWS, new Set(["4"])).map(({ id }) => id)).toStrictEqual([
        "1",
        "2",
        "4",
      ]);
    });

    it("keeps a match's descendants with its ancestors, and not its siblings", () => {
      expect(keep(ROWS, new Set(["2"])).map(({ id }) => id)).toStrictEqual([
        "1",
        "2",
        "4",
      ]);
    });

    it("keeps every descendant of a root match, however deep, but not an unrelated root", () => {
      expect(keep(ROWS, new Set(["1"])).map(({ id }) => id)).toStrictEqual([
        "1",
        "2",
        "4",
        "3",
      ]);
    });

    it("keeps no row when nothing matches", () => {
      expect(keep(ROWS, new Set())).toStrictEqual([]);
    });

    it("lists a match's subtree ids on their own", () => {
      expect(graphService.matchedSubtrees(ROWS, new Set(["2"]))).toStrictEqual(
        new Set(["2", "4"]),
      );
    });

    it("stops at a parent no row has, so a row whose parent is missing stays a root", () => {
      const kept = keep(
        [{ id: "7", label: "Stray", parentId: "99" }],
        new Set(["7"]),
      );

      expect(kept.map(({ id }) => id)).toStrictEqual(["7"]);
    });

    it("ends each walk on a cycle, keeping each row once", () => {
      const kept = keep(
        [
          { id: "a", label: "A", parentId: "b" },
          { id: "b", label: "B", parentId: "a" },
        ],
        new Set(["a"]),
      );

      expect(kept.map(({ id }) => id).toSorted()).toStrictEqual(["a", "b"]);
    });
  });

  describe("orderRowsByRank", () => {
    it("orders rows by their position in the rank, keeping ties in row order", () => {
      const rows: GraphTreeRow[] = [
        { id: "1", label: "Work", parentId: undefined },
        { id: "2", label: "Email", parentId: "1" },
        { id: "3", label: "Meetings", parentId: "1" },
      ];

      const ordered = graphService.orderRowsByRank(rows, ["3", "1", "2"]);

      expect(ordered.map(({ id }) => id)).toStrictEqual(["3", "1", "2"]);
    });

    it("places a row the rank omits after every ranked row", () => {
      const rows: GraphTreeRow[] = [
        { id: "1", label: "Work", parentId: undefined },
        { id: "9", label: "Stray", parentId: undefined },
      ];

      const ordered = graphService.orderRowsByRank(rows, ["9"]);

      expect(ordered.map(({ id }) => id)).toStrictEqual(["9", "1"]);
    });

    it("skips a rank id that no row has, keeping the rows it names", () => {
      const rows: GraphTreeRow[] = [
        { id: "9", label: "Stray", parentId: undefined },
      ];

      const ordered = graphService.orderRowsByRank(rows, ["7", "9"]);

      expect(ordered.map(({ id }) => id)).toStrictEqual(["9"]);
    });
  });

  describe("pageTreeRows", () => {
    const forest: GraphTreeRow[] = [
      { id: "1", label: "Work", parentId: undefined },
      { id: "2", label: "Email", parentId: "1" },
      { id: "3", label: "Meetings", parentId: "1" },
      { id: "4", label: "Inbox", parentId: "2" },
      { id: "5", label: "Errands", parentId: undefined },
      { id: "6", label: "Home", parentId: undefined },
    ];

    it("keeps the roots of the first page with each one's descendants, in row order", () => {
      const paged = graphService.pageTreeRows(forest, { limit: 2, page: 1 });

      expect(paged.rows.map(({ id }) => id)).toStrictEqual([
        "1",
        "2",
        "3",
        "4",
        "5",
      ]);
      expect(paged.warning).toBeUndefined();
    });

    it("keeps the roots of a later page, with their descendants", () => {
      const paged = graphService.pageTreeRows(forest, { limit: 2, page: 2 });

      expect(paged.rows.map(({ id }) => id)).toStrictEqual(["6"]);
      expect(paged.warning).toBeUndefined();
    });

    it("selects nothing past the last root and warns with the page, limit, and root count", () => {
      const paged = graphService.pageTreeRows(forest, { limit: 2, page: 3 });

      expect(paged.rows).toStrictEqual([]);
      expect(paged.warning).toBe(
        "Page 3 with --limit 2 is past the last root: the tree has 3 roots in total, so nothing is drawn",
      );
    });

    it("warns in the singular for a tree with one root", () => {
      const paged = graphService.pageTreeRows(forest.slice(0, 1), {
        limit: 1,
        page: 2,
      });

      expect(paged.warning).toBe(
        "Page 2 with --limit 1 is past the last root: the tree has 1 root in total, so nothing is drawn",
      );
    });

    it("warns on page 1 of a tree with no roots", () => {
      const paged = graphService.pageTreeRows([], { limit: 1, page: 1 });

      expect(paged.rows).toStrictEqual([]);
      expect(paged.warning).toContain("the tree has 0 roots in total");
    });

    it("counts a row whose parent no row has as a root", () => {
      const rows: GraphTreeRow[] = [
        { id: "7", label: "Stray", parentId: "99" },
        { id: "8", label: "Child", parentId: "7" },
        { id: "9", label: "Other", parentId: undefined },
      ];

      const paged = graphService.pageTreeRows(rows, { limit: 1, page: 1 });

      expect(paged.rows.map(({ id }) => id)).toStrictEqual(["7", "8"]);
    });

    it("keeps a hub's 200,000 children without overflowing the call stack", () => {
      const rows: GraphTreeRow[] = [
        { id: "hub", label: "Hub", parentId: undefined },
        ...Array.from({ length: 200_000 }, (_, index) => ({
          id: `c${String(index)}`,
          label: "Leaf",
          parentId: "hub",
        })),
      ];

      const paged = graphService.pageTreeRows(rows, { limit: 1, page: 1 });

      expect(paged.rows).toHaveLength(200_001);
    });

    it("leaves out a cycle that no selected root reaches", () => {
      const rows: GraphTreeRow[] = [
        { id: "1", label: "Work", parentId: undefined },
        { id: "2", label: "Loop a", parentId: "3" },
        { id: "3", label: "Loop b", parentId: "2" },
      ];

      const paged = graphService.pageTreeRows(rows, { limit: 1, page: 1 });

      expect(paged.rows.map(({ id }) => id)).toStrictEqual(["1"]);
    });
  });

  describe("a tree row's icon and note", () => {
    it("passes them to its node, leaving out what the row lacks", () => {
      const graph = graphService.buildTreeGraph([
        {
          icon: "sun",
          id: "a",
          label: "Solar",
          note: "The Sun",
          parentId: undefined,
        },
        { id: "b", label: "Season", parentId: "a" },
      ]);

      expect(graph.nodes).toStrictEqual([
        {
          icon: "sun",
          id: "a",
          label: "Solar",
          marker: "root",
          note: "The Sun",
        },
        { id: "b", label: "Season" },
      ]);
    });
  });
});
