import { describe, expect, it } from "vitest";

import {
  listDefaultOpen,
  listLeaves,
  listRelations,
  listRows,
  nestRows,
  pressInputOrLink,
  readKey,
  toggleValue,
  toRowId,
} from "./query-menu-tree.utilities";

import type { QueryMenuNode } from "./query-menu-tree.types";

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
  { label: "Later", lazy: true, value: "later" },
];

describe("query-menu-tree utilities", () => {
  describe(listLeaves, () => {
    it("lists the leaves at or beneath a node", () => {
      expect(listLeaves(PARITY).map((leaf) => leaf.value)).toStrictEqual([
        "even",
        "deep",
      ]);
      expect(listLeaves({ label: "A", value: "a" })).toHaveLength(1);
    });

    it("lists no option for a branch still to load or one that holds none", () => {
      expect(
        listLeaves({ label: "Later", lazy: true, value: "later" }),
      ).toStrictEqual([]);
      expect(
        listLeaves({ children: [], label: "Empty", value: "empty" }),
      ).toStrictEqual([]);
    });
  });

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

  describe(readKey, () => {
    const rows = listRows(ITEMS, { open: ["parity"], query: "" }).rows;
    const at = (value: string): number =>
      rows.findIndex((row) => row.node.value === value);

    it("moves down and up, and not past either end", () => {
      expect(readKey("ArrowDown", rows, 0)).toStrictEqual({
        key: "parity\u001Feven",
        kind: "move",
      });
      expect(readKey("ArrowUp", rows, 1)).toStrictEqual({
        key: "parity",
        kind: "move",
      });
      expect(readKey("ArrowUp", rows, 0)).toBeUndefined();
      expect(readKey("ArrowDown", rows, rows.length - 1)).toBeUndefined();
    });

    it("opens a closed branch with Right and enters an open one", () => {
      expect(readKey("ArrowRight", rows, at("later"))).toStrictEqual({
        kind: "press",
      });
      expect(readKey("ArrowRight", rows, at("parity"))).toStrictEqual({
        key: "parity\u001Feven",
        kind: "move",
      });
      expect(readKey("ArrowRight", rows, at("prime"))).toBeUndefined();
    });

    it("does not enter an open branch that holds nothing", () => {
      const empty = listRows(
        [
          { children: [], label: "E", value: "e" },
          { label: "F", value: "f" },
        ],
        { open: ["e"], query: "" },
      ).rows;

      expect(readKey("ArrowRight", empty, 0)).toBeUndefined();
    });

    it("closes an open branch with Left, else goes to the parent", () => {
      expect(readKey("ArrowLeft", rows, at("parity"))).toStrictEqual({
        kind: "press",
      });
      expect(readKey("ArrowLeft", rows, at("even"))).toStrictEqual({
        key: "parity",
        kind: "move",
      });
      expect(readKey("ArrowLeft", rows, at("prime"))).toBeUndefined();
    });

    it("presses with Enter and Space, and ignores other keys and missing rows", () => {
      expect(readKey("Enter", rows, 0)).toStrictEqual({ kind: "press" });
      expect(readKey(" ", rows, 0)).toStrictEqual({ kind: "press" });
      expect(readKey("a", rows, 0)).toBeUndefined();
      expect(readKey("Enter", rows, -1)).toBeUndefined();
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

    it("does not list a branch still to load when searching its name", () => {
      expect(listRows(ITEMS, { open: [], query: "later" }).rows).toStrictEqual(
        [],
      );
    });

    it("lists only the leaves matching the search, flat, whatever is open", () => {
      expect(
        listRows(ITEMS, { open: [], query: "ITSELF" }).rows.map(
          (row) => row.node.value,
        ),
      ).toStrictEqual(["prime"]);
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

  describe(toggleValue, () => {
    it("adds a value, or removes it when present", () => {
      expect(toggleValue(["a"], "b")).toStrictEqual(["a", "b"]);
      expect(toggleValue(["a", "b"], "a")).toStrictEqual(["b"]);
    });
  });

  describe(listRelations, () => {
    it("never takes a solo row in bulk", () => {
      const relations = listRelations({
        children: [
          { label: "Two", value: "two" },
          { label: "Text", solo: true, value: "text:parity" },
        ],
        label: "Parity",
        value: "parity",
      });

      expect(relations).toStrictEqual({
        children: ["two"],
        descendants: ["two"],
        leaves: ["two"],
      });
    });
  });

  describe(pressInputOrLink, () => {
    it("leaves a row with neither an input nor a link", () => {
      const [row] = listRows(ITEMS, { open: [], query: "" }).rows;

      expect(
        row &&
          pressInputOrLink(document.createElement("div"), row, {
            altKey: false,
            ctrlKey: false,
            metaKey: false,
            shiftKey: false,
          }),
      ).toBe(false);
    });
  });

  describe(toRowId, () => {
    it("encodes a key, so that an id holds no space or quote", () => {
      expect(toRowId("menu", 'a b"')).toBe("menu-a%20b%22");
    });
  });
});
