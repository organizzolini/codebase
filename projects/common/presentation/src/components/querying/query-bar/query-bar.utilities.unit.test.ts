import { describe, expect, expectTypeOf, it, vi } from "vitest";

import * as shared from "../../../index";

import { EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import {
  countFilterNodes,
  nameOf,
  setSlice,
  toChanges,
  toFold,
  toGroupNodes,
  toListOptions,
  toLoadStatus,
  toNodes,
  toQueryInput,
  toReplaceMenu,
  toSingle,
} from "./query-bar.utilities";

import type {
  QueryFilterNode,
  QueryFilterRule,
  QueryInputShape,
} from "./query-bar.types";

/** The interface's `QueryInput`, copied by shape: its optional slices, a required pagination. */
interface InterfaceFilterNodeInput {
  and?: InterfaceFilterNodeInput[] | null;
  filter?: null | string;
  not?: InterfaceFilterNodeInput | null;
  or?: InterfaceFilterNodeInput[] | null;
  range?: null | { end?: null | number; field: string; start?: null | number };
}

interface InterfaceQueryInput {
  filtering?: null | { root: InterfaceFilterNodeInput };
  grouping?: null | { filters?: null | string[]; levels: string[] };
  pagination: { page: number; size: number };
  path?: null | string[];
  selecting?: null | { fields: string[]; tags: string[] };
  sorting?: null | {
    levels: { field: string; order: "ASCENDING" | "DESCENDING" }[];
  };
  viewing?: null | { view: string };
}

describe("query-bar utilities", () => {
  describe(nameOf, () => {
    it("names the option, else falls back to the slug", () => {
      const options = [{ name: "Table", slug: "table" }];

      expect(nameOf(options, "table")).toBe("Table");
      expect(nameOf(options, "cards")).toBe("cards");
    });
  });

  describe(setSlice, () => {
    it("sets a slice and removes it, leaving the rest", () => {
      expect(
        setSlice(EMPTY_QUERY, "viewing", { view: "overview" }),
      ).toStrictEqual({
        ...EMPTY_QUERY,
        viewing: { view: "overview" },
      });
      expect(setSlice(FULL_QUERY, "viewing", undefined)).not.toHaveProperty(
        "viewing",
      );
    });

    it("returns to the first page when the results change, keeping the size", () => {
      for (const key of [
        "filtering",
        "grouping",
        "sorting",
        "viewing",
      ] as const) {
        expect(setSlice(FULL_QUERY, key, undefined).pagination).toStrictEqual({
          page: 1,
          size: 25,
        });
      }
    });

    it("keeps the page when only the page or the fields shown change", () => {
      expect(
        setSlice(FULL_QUERY, "pagination", { page: 2, size: 25 }).pagination,
      ).toStrictEqual({
        page: 2,
        size: 25,
      });
      expect(
        setSlice(FULL_QUERY, "selecting", undefined).pagination,
      ).toStrictEqual({
        page: 3,
        size: 25,
      });
    });
  });

  describe("setSlice with opened headings", () => {
    const opened = { ...FULL_QUERY, open: { even: 2, "even>two": 3 } };

    it.each(["grouping", "viewing"] as const)("closes them for %s", (key) => {
      expect(setSlice(opened, key, undefined)).not.toHaveProperty("open");
    });

    it.each(["filtering", "sorting"] as const)(
      "returns them to page 1 for %s",
      (key) => {
        expect(setSlice(opened, key, undefined).open).toStrictEqual({
          even: 1,
          "even>two": 1,
        });
      },
    );

    it("returns them to page 1 for a new page size only", () => {
      expect(
        setSlice(opened, "pagination", { page: 1, size: 100 }).open,
      ).toStrictEqual({
        even: 1,
        "even>two": 1,
      });
      expect(
        setSlice(opened, "pagination", { page: 4, size: 25 }).open,
      ).toStrictEqual(opened.open);
      expect(setSlice(opened, "selecting", undefined).open).toStrictEqual(
        opened.open,
      );
    });

    it("compares a size with the default when the query names none", () => {
      const bare = { ...EMPTY_QUERY, open: { even: 2 } };

      expect(
        setSlice(bare, "pagination", { page: 2, size: 50 }).open,
      ).toStrictEqual({ even: 2 });
      expect(
        setSlice(bare, "pagination", { page: 1, size: 25 }).open,
      ).toStrictEqual({ even: 1 });
    });
  });

  describe(toChanges, () => {
    it("lists every value added and taken away, each once", () => {
      expect(toChanges(["a", "b", "b"], ["c", "d"])).toStrictEqual({
        added: ["c", "d"],
        removed: ["a", "b"],
      });
      expect(toChanges(["a"], ["a"])).toStrictEqual({
        added: [],
        removed: [],
      });
    });
  });

  describe(toGroupNodes, () => {
    it("lists a group's filters beneath it, else loads them on opening", () => {
      expect(
        toGroupNodes(
          [
            {
              filters: [{ name: "Even", slug: "even" }],
              name: "Parity",
              slug: "parity",
            },
            { name: "Primes", slug: "primes" },
          ],
          true,
        ),
      ).toMatchObject([
        {
          checkable: true,
          children: [{ label: "Even", value: "parity/even" }],
          lazy: false,
          value: "parity",
        },
        { children: undefined, lazy: true, value: "primes" },
      ]);
    });
  });

  describe(toNodes, () => {
    it("makes a leaf per option, valued with the prefix", () => {
      expect(
        toNodes(
          [{ name: "Prime", note: "Only itself", slug: "prime" }],
          "tag:",
        ),
      ).toStrictEqual([
        {
          label: "Prime",
          links: undefined,
          note: "Only itself",
          value: "tag:prime",
        },
      ]);
    });
  });

  describe("an option's keywords", () => {
    it("go to its menu node", () => {
      expect(
        toNodes([{ keywords: ["body_mars"], name: "Mars", slug: "mars" }]),
      ).toMatchObject([{ keywords: ["body_mars"] }]);
    });
  });

  describe("options with categories and children", () => {
    const options = [
      { name: "Loose", slug: "loose" },
      { category: "Kinds", disabled: true, name: "One", slug: "one" },
      {
        children: [{ name: "Deep", slug: "deep" }],
        folder: true,
        name: "Folder",
        slug: "folder",
      },
      { category: "Kinds", name: "Two", slug: "two" },
    ];

    it("lists a category open where it first appears", () => {
      expect(toNodes(options, "x:")).toMatchObject([
        { value: "x:loose" },
        {
          children: [{ disabled: true, value: "x:one" }, { value: "x:two" }],
          defaultOpen: true,
          label: "Kinds",
          value: "category:x:Kinds",
        },
        {
          checkable: false,
          children: [{ value: "x:deep" }],
          value: "x:folder",
        },
      ]);
    });

    it("names an option at any depth", () => {
      expect(nameOf(options, "deep")).toBe("Deep");
    });

    it("keeps the ellipsis off a branch over leaves alone", () => {
      const [group] = toGroupNodes(
        [{ filters: [{ name: "A", slug: "a" }], name: "G", slug: "g" }],
        true,
      );

      expect(group?.plain).toBe(true);
    });

    it("drops a category emptied by others' picks from a replace menu", () => {
      const picks = { current: "loose", picked: ["loose", "one", "two"] };

      expect(
        toReplaceMenu(toNodes(options), picks, () => {}).items.map(
          (node) => node.value,
        ),
      ).toStrictEqual(["loose", "folder"]);
    });
  });

  describe(toSingle, () => {
    it("hands over the one value, and nothing when there is none", () => {
      const onPick = vi.fn<(value: string) => void>();

      toSingle(onPick)(["a", "b"]);
      toSingle(onPick)([]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith("a");
    });
  });

  describe(toQueryInput, () => {
    it("drops the layout and display and keeps every other slice", () => {
      expect(toQueryInput(FULL_QUERY)).toStrictEqual({
        filtering: { root: { and: [{ or: [{ filter: "parity/even" }] }] } },
        grouping: { levels: ["parity"] },
        pagination: { page: 3, size: 25 },
        selecting: { fields: ["digits"], tags: ["prime"] },
        sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
        viewing: { view: "overview" },
      });
    });

    it("compiles the rules, OR within one and AND between them", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              { filters: ["even", "odd"], group: "parity", operator: "any" },
              { filters: ["two"], group: "primes", operator: "none" },
              { end: 100, field: "digits", start: 40 },
              { field: "digits", start: 0 },
            ],
          },
        }).filtering,
      ).toStrictEqual({
        root: {
          and: [
            { or: [{ filter: "parity/even" }, { filter: "parity/odd" }] },
            { not: { or: [{ filter: "primes/two" }] } },
            { range: { end: 100, field: "digits", start: 40 } },
            { range: { field: "digits", start: 0 } },
          ],
        },
      });
    });

    it("leaves out a rule with no filters or no bound, and then filtering", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              { filters: [], group: "parity", operator: "none" },
              { field: "digits" },
            ],
          },
        }),
      ).not.toHaveProperty("filtering");
    });

    it("sends a range turned outside as its negation", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [{ end: 5, field: "digits", outside: true, start: 3 }],
          },
        }).filtering,
      ).toStrictEqual({
        root: {
          and: [{ not: { range: { end: 5, field: "digits", start: 3 } } }],
        },
      });
    });

    it("leaves out an outside range with no bound", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: { rules: [{ field: "digits", outside: true }] },
        }),
      ).not.toHaveProperty("filtering");
    });

    it("sends the group filters, and never the opened headings", () => {
      const input = toQueryInput({
        ...EMPTY_QUERY,
        grouping: { filters: ["parity/even"], levels: ["parity"] },
        open: { even: 2 },
      });

      expect(input.grouping).toStrictEqual({
        filters: ["parity/even"],
        levels: ["parity"],
      });
      expect(input).not.toHaveProperty("open");
    });

    it("names the first page of fifty when the query names none, and leaves absent slices out", () => {
      expect(toQueryInput(EMPTY_QUERY)).toStrictEqual({
        pagination: { page: 1, size: 50 },
      });
    });

    it("is assignable to the interface's input, and holds no key it lacks", () => {
      expectTypeOf<QueryInputShape>().toExtend<InterfaceQueryInput>();
      expectTypeOf<keyof QueryInputShape>().toExtend<
        keyof InterfaceQueryInput
      >();
      expectTypeOf(toQueryInput(FULL_QUERY)).toExtend<InterfaceQueryInput>();
    });
  });

  describe(toFold, () => {
    it("folds and unfolds one strip, leaving the others and the page", () => {
      const onChange = vi.fn<(next: typeof FULL_QUERY) => void>();
      const value = { ...FULL_QUERY, folded: ["group" as const] };
      const fold = toFold({ onChange, value }, "sort");

      expect(fold.isFolded).toBe(false);
      expect(toFold({ onChange, value }, "group").isFolded).toBe(true);

      fold.onFold();

      expect(onChange).toHaveBeenLastCalledWith({
        ...value,
        folded: ["group", "sort"],
      });

      toFold({ onChange, value }, "group").onUnfold();

      expect(onChange).toHaveBeenLastCalledWith({ ...value, folded: [] });
    });
  });

  describe(toListOptions, () => {
    /** What each handler of one item hands on, by name. */
    function run(items: readonly string[], index: number): unknown {
      const results: Record<string, unknown> = {};
      let key = "";
      const options = toListOptions(items, index, (next) => {
        results[key] = next;
      });

      for (const [name, handler] of Object.entries(options)) {
        key = name;
        handler?.();
      }

      return results;
    }

    it("moves, keeps only and removes an item in the middle", () => {
      expect(run(["a", "b", "c"], 1)).toStrictEqual({
        onMoveLeft: ["b", "a", "c"],
        onMoveRight: ["a", "c", "b"],
        onOnly: ["b"],
        onRemove: ["a", "c"],
      });
    });

    it("cannot move past either end", () => {
      expect(toListOptions(["a", "b"], 0, () => {}).onMoveLeft).toBeUndefined();
      expect(
        toListOptions(["a", "b"], 1, () => {}).onMoveRight,
      ).toBeUndefined();
    });

    it("can only remove the one item of a list", () => {
      expect(run(["a"], 0)).toStrictEqual({ onRemove: [] });
    });
  });

  describe(toReplaceMenu, () => {
    const items = [
      {
        children: [
          { label: "Digits", value: "digits" },
          { label: "Parity", value: "parity" },
        ],
        label: "Fields",
        value: "fields",
      },
      { label: "Count", value: "count" },
    ];

    it("offers no other pick, and ignores picking the current one", () => {
      const onReplace = vi.fn<(next: string) => void>();
      const menu = toReplaceMenu(
        items,
        { current: "digits", picked: ["digits", "parity"] },
        onReplace,
      );

      expect(menu.value).toStrictEqual(["digits"]);
      expect(menu.items[0]?.children).toStrictEqual([
        { label: "Digits", value: "digits" },
      ]);
      expect(menu.items[1]?.children).toBeUndefined();

      menu.onValueChange(["digits"]);

      expect(menu.items[1]?.children).toBeUndefined();
      expect(onReplace).not.toHaveBeenCalled();

      menu.onValueChange(["count"]);

      expect(onReplace).toHaveBeenCalledExactlyOnceWith("count");
    });
  });

  describe(toLoadStatus, () => {
    it("says only an absent group of filters is loading or failed", () => {
      const group = { name: "Primes", slug: "primes" };

      expect(toLoadStatus(group, [])).toBe("Loading…");
      expect(toLoadStatus(group, ["primes"])).toBe("Could not load");
      expect(toLoadStatus({ ...group, filters: [] }, [])).toBeUndefined();
      expect(toLoadStatus(undefined, [])).toBeUndefined();
    });
  });

  it("shares setSlice with a caller that pages beside the bar", () => {
    expect(shared).toHaveProperty("setSlice", setSlice);
  });

  describe(countFilterNodes, () => {
    const nodes = (node: QueryFilterNode): number => {
      if ("not" in node) return 1 + nodes(node.not);
      const children = "and" in node ? node.and : "or" in node ? node.or : [];

      return children.reduce((sum, child) => sum + nodes(child), 1);
    };

    it.each<[string, QueryFilterRule[]]>([
      ["no rules", []],
      ["a rule still empty", [{ filters: [], group: "a", operator: "any" }]],
      ["an unbounded range", [{ field: "digits" }]],
      ["an unbounded outside range", [{ field: "digits", outside: true }]],
      ["an outside range", [{ field: "digits", outside: true, start: 1 }]],
      [
        "every kind of rule",
        [
          { filters: ["x", "y"], group: "a", operator: "any" },
          { filters: ["x"], group: "b", operator: "none" },
          { field: "digits", start: 1 },
        ],
      ],
    ])("counts the nodes the API is sent for %s", (_name, rules) => {
      const root = toQueryInput({
        display: [],
        filtering: { rules },
        layout: "list",
      }).filtering?.root;

      expect(countFilterNodes(rules)).toBe(
        root === undefined ? 0 : nodes(root),
      );
    });
  });
});
