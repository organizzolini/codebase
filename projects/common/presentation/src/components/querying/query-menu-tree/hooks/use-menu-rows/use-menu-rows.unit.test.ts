import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMenuRows } from "./use-menu-rows";

import type { QueryMenuNode } from "../../query-menu-tree.types";

const { listDefaultOpen, listRows, nestRows, toRowId } = renderHook(() =>
  useMenuRows(),
).result.current;

const PARITY: QueryMenuNode = {
  children: [
    { label: "Even", value: "even" },
    {
      children: [{ label: "Deep", value: "deep" }],
      label: "Odd",
      value: "odd",
    },
  ],
  label: "Parity",
  value: "parity",
};
const ITEMS: readonly QueryMenuNode[] = [
  PARITY,
  { label: "Prime", note: "Only itself", value: "prime" },
  { children: [], label: "Later", value: "later" },
];

describe("query-menu-tree utilities", () => {
  describe(listDefaultOpen, () => {
    it("lists every branch open from the start by where it sits", () => {
      const inner: QueryMenuNode = {
        children: [],
        defaultOpen: true,
        label: "Inner",
        value: "inner",
      };
      const leaf = { defaultOpen: true, label: "Leaf", value: "leaf" };

      expect(
        listDefaultOpen([
          { children: [inner, leaf], label: "Outer", value: "outer" },
        ]),
      ).toStrictEqual([{ key: "outer\u001Finner", node: inner }]);
    });
  });

  describe(nestRows, () => {
    it("puts the rows beneath a branch in its group", () => {
      const rows = listRows(ITEMS, {
        open: ["parity", "parity\u001Fodd"],
        query: "",
      }).rows;
      const nested = nestRows(rows);

      expect(nested.map((entry) => entry.row.node.value)).toStrictEqual([
        "parity",
        "prime",
        "later",
      ]);
      expect(
        nested[0]?.children.map((entry) => entry.row.node.value),
      ).toStrictEqual(["even", "odd"]);
      expect(nested[0]?.children[1]?.children).toHaveLength(1);
    });
  });

  describe(listRows, () => {
    it.each([
      [200, false],
      [201, true],
    ])("says whether a search of %i matches was cut", (matches, isCut) => {
      const many = Array.from({ length: matches }, (_, at) => ({
        label: `Row ${String(at)}`,
        value: String(at),
      }));
      const found = listRows(many, { open: [], query: "row" });

      expect(found.rows).toHaveLength(200);
      expect(found.isCut).toBe(isCut);
      expect(listRows(many, { open: [], query: " " }).isCut).toBe(false);
    });

    it("notes a shared name's branch even when its twin is cut", () => {
      const toBranch = (label: string): QueryMenuNode => ({
        children: [
          ...Array.from({ length: 199 }, (_, at) => ({
            label: `Row ${label} ${String(at)}`,
            value: `${label}-${String(at)}`,
          })),
          { label: "Row shared", value: `${label}-shared` },
        ],
        label,
        value: label,
      });
      const { isCut, rows } = listRows([toBranch("A"), toBranch("B")], {
        noteBranches: true,
        open: [],
        query: "row",
      });

      expect(isCut).toBe(true);
      expect(rows.at(-1)?.node).toMatchObject({
        label: "Row shared",
        note: "A",
      });
      expect(rows[0]?.node.note).toBeUndefined();
    });

    it("draws only the top rows while nothing is open", () => {
      expect(
        listRows(ITEMS, { open: [], query: "" }).rows.map(
          (row) => row.node.value,
        ),
      ).toStrictEqual(["parity", "prime", "later"]);
    });

    it("draws an open branch's rows deeper, and marks branches", () => {
      const rows = listRows(ITEMS, {
        open: ["parity", "parity\u001Fodd"],
        query: " ",
      }).rows;

      expect(
        rows.map((row) => [
          row.node.value,
          row.depth,
          row.isBranch,
          row.isExpanded,
        ]),
      ).toStrictEqual([
        ["parity", 0, true, true],
        ["even", 1, false, false],
        ["odd", 1, true, true],
        ["deep", 2, false, false],
        ["prime", 0, false, false],
        ["later", 0, true, false],
      ]);
    });

    it("lists only the leaves matching the search, flat, whatever is open", () => {
      expect(
        listRows(ITEMS, { open: [], query: "ITSELF" }).rows.map(
          (row) => row.node.value,
        ),
      ).toStrictEqual(["prime"]);
    });
  });

  describe("headers", () => {
    const shapes: readonly QueryMenuNode[] = [
      { label: "Bare", value: "bare" },
      {
        children: [
          { header: "Circle", label: "Disc", value: "disc" },
          { header: "Circle", label: "Dome", value: "dome" },
          { header: "Rectangle", label: "Grid", value: "grid" },
        ],
        header: "Circle",
        label: "Maps",
        value: "maps",
      },
      { header: "Circle", label: "Ring", value: "ring" },
    ];

    it("heads the first row of each, among its neighbors alone", () => {
      expect(
        listRows(shapes, { open: ["maps"], query: "" }).rows.map((row) => [
          row.node.value,
          row.heading,
        ]),
      ).toStrictEqual([
        ["bare", undefined],
        ["maps", "Circle"],
        ["disc", "Circle"],
        ["dome", undefined],
        ["grid", "Rectangle"],
        ["ring", undefined],
      ]);
    });

    it("finds a row by its header, listing matches without headings", () => {
      expect(
        listRows(shapes, { open: [], query: "rectangle" }).rows.map((row) => [
          row.node.value,
          row.heading,
        ]),
      ).toStrictEqual([["grid", undefined]]);
    });
  });

  describe("a value under two branches", () => {
    const shared = [{ label: "Two", value: "two" }];
    const items: readonly QueryMenuNode[] = [
      { children: shared, label: "A", value: "a" },
      { children: shared, label: "B", value: "b" },
    ];

    it("keys each row by where it sits", () => {
      expect(
        listRows(items, { open: ["a", "b"], query: "" }).rows.map((row) => [
          row.key,
          row.parent,
        ]),
      ).toStrictEqual([
        ["a", undefined],
        ["a\u001Ftwo", "a"],
        ["b", undefined],
        ["b\u001Ftwo", "b"],
      ]);
    });

    it("is listed once by a search, keyed by its value", () => {
      expect(
        listRows(items, { open: [], query: "two" }).rows.map((row) => row.key),
      ).toStrictEqual(["two"]);
    });
  });

  describe("searching keywords", () => {
    const items = [
      { keywords: ["body_mars", "planet"], label: "Mars", value: "mars" },
      { label: "Venus", note: "Morning star", value: "venus" },
    ];
    const search = (query: string): string[] =>
      listRows(items, { open: [], query }).rows.map((row) => row.key);

    it("finds a row by a keyword alone", () => {
      expect(search("BODY_")).toStrictEqual(["mars"]);
    });

    it("needs every word, across label, note and keywords", () => {
      expect(search(" planet  mars ")).toStrictEqual(["mars"]);
      expect(search("star venus")).toStrictEqual(["venus"]);
      expect(search("mars star")).toStrictEqual([]);
    });
  });

  describe(toRowId, () => {
    it("encodes a key, so that an id holds no space or quote", () => {
      expect(toRowId("menu", 'a b"')).toBe("menu-a%20b%22");
    });
  });
});
