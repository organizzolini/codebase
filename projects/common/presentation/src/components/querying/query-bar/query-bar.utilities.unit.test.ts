import { describe, expect, expectTypeOf, it, vi } from "vitest";

import * as shared from "../../../index";

import { EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import {
  countFilterNodes,
  hasScoredRule,
  nameOf,
  setSlice,
  toChanges,
  toFold,
  toGroupNodes,
  toListOptions,
  toLoadStatus,
  toNodes,
  toQueryInput,
  toRankedQuery,
  toReplaceMenu,
  toSingle,
} from "./query-bar.utilities";

import type {
  QueryAttribute,
  QueryFilterRule,
  QueryInputShape,
  QueryOperator,
} from "./query-bar.types";

/** The interface's `QueryInput`, copied by shape: its optional slices, a required pagination. */
interface InterfaceFilterNodeInput {
  and?: InterfaceFilterNodeInput[] | null;
  condition?: null | {
    field: string;
    operator: QueryOperator;
    values: string[];
  };
  not?: InterfaceFilterNodeInput | null;
  or?: InterfaceFilterNodeInput[] | null;
}

interface InterfaceQueryInput {
  filtering?: null | { root: InterfaceFilterNodeInput };
  grouping?: null | { filters?: null | string[]; levels: string[] };
  pagination: { page: number; size: number };
  path?: null | string[];
  selecting?: null | { attributes: string[] };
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

  describe(hasScoredRule, () => {
    it.each<[QueryOperator, string[], boolean | undefined, boolean]>([
      ["MATCHES", ["am"], undefined, true],
      ["SIMILAR_TO", ["am"], undefined, true],
      ["MEANS", ["am"], undefined, true],
      ["CONTAINS", ["am"], undefined, false],
      ["MATCHES", [], undefined, false],
      ["MATCHES", [" "], undefined, false],
      ["MATCHES", ["am"], true, false],
    ])(
      "reads %s %j, negated %s, as %s",
      (operator, values, negated, scored) => {
        expect(
          hasScoredRule({
            ...EMPTY_QUERY,
            filtering: {
              rules: [{ field: "title", negated, operator, values }],
            },
          }),
        ).toBe(scored);
      },
    );
  });

  describe("a sort by relevance", () => {
    const relevance = { field: "relevance", order: "DESCENDING" } as const;
    const digits = { field: "digits", order: "ASCENDING" } as const;
    const matches: QueryFilterRule = {
      field: "title",
      operator: "MATCHES",
      values: ["am"],
    };

    it.each([
      [[relevance], undefined],
      [[digits, relevance], { levels: [digits] }],
    ])("leaves %j with the last scored rule", (levels, sorting) => {
      const next = toRankedQuery({ ...EMPTY_QUERY, sorting: { levels } });

      expect(next.sorting).toStrictEqual(sorting);
    });

    it("stays while a scored rule does, and is not sent without one", () => {
      const scored = {
        ...EMPTY_QUERY,
        filtering: { rules: [matches] },
        sorting: { levels: [relevance] },
      };

      expect(toRankedQuery(scored)).toBe(scored);

      expect(toQueryInput(scored).sorting).toStrictEqual({
        levels: [relevance],
      });
      expect(
        toQueryInput({ ...EMPTY_QUERY, sorting: { levels: [relevance] } }),
      ).not.toHaveProperty("sorting");
    });

    it("is left to the API while it is only the default", () => {
      expect(
        toQueryInput({ ...EMPTY_QUERY, filtering: { rules: [matches] } }),
      ).not.toHaveProperty("sorting");
    });
  });

  describe("text values", () => {
    it.each(["a/b", "a, b", `"a" 'b'`, "amāre "])(
      "sends %j as typed",
      (text) => {
        const rule: QueryFilterRule = {
          field: "title",
          operator: "CONTAINS",
          values: [text, " "],
        };

        expect(
          toQueryInput({ ...EMPTY_QUERY, filtering: { rules: [rule] } })
            .filtering,
        ).toStrictEqual({
          root: {
            and: [
              {
                condition: {
                  field: "title",
                  operator: "CONTAINS",
                  values: [text],
                },
              },
            ],
          },
        });
      },
    );

    it("neither sends nor counts a blank one", () => {
      const rule: QueryFilterRule = {
        field: "title",
        operator: "MATCHES",
        values: ["  "],
      };

      expect(countFilterNodes([rule])).toBe(0);
      expect(
        toQueryInput({ ...EMPTY_QUERY, filtering: { rules: [rule] } }),
      ).not.toHaveProperty("filtering");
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
              discrete: { options: [{ name: "Even", slug: "even" }] },
              name: "Parity",
              slug: "parity",
              strips: ["group"],
            },
            {
              discrete: {},
              name: "Primes",
              slug: "primes",
              strips: ["group"],
            },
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
        [
          {
            discrete: { options: [{ name: "A", slug: "a" }] },
            name: "G",
            slug: "g",
            strips: ["group"],
          },
        ],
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
        filtering: {
          root: {
            and: [
              {
                condition: {
                  field: "parity",
                  operator: "IS",
                  values: ["even"],
                },
              },
            ],
          },
        },
        grouping: { levels: ["parity"] },
        pagination: { page: 3, size: 25 },
        selecting: { attributes: ["digits", "prime"] },
        sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
        viewing: { view: "overview" },
      });
    });

    it("writes each rule as a condition, under not when negated", () => {
      const range: QueryFilterRule = {
        field: "digits",
        operator: "BETWEEN",
        values: ["40", "100"],
      };
      const primes: QueryFilterRule = {
        field: "primes",
        negated: true,
        operator: "IS",
        values: ["two", "three"],
      };

      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: { rules: [range, primes] },
        }).filtering,
      ).toStrictEqual({
        root: {
          and: [
            {
              condition: {
                field: "digits",
                operator: "BETWEEN",
                values: ["40", "100"],
              },
            },
            {
              not: {
                condition: {
                  field: "primes",
                  operator: "IS",
                  values: ["two", "three"],
                },
              },
            },
          ],
        },
      });
    });

    it("leaves out a rule with no values, and then filtering", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              {
                field: "parity",
                negated: true,
                operator: "IS",
                values: [],
              },
              { field: "digits", operator: "BETWEEN", values: ["", ""] },
            ],
          },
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
      const group: QueryAttribute = {
        discrete: {},
        name: "Primes",
        slug: "primes",
        strips: ["group"],
      };

      expect(toLoadStatus(group, [])).toBe("Loading…");
      expect(toLoadStatus(group, ["primes"])).toBe("Could not load");
      expect(
        toLoadStatus({ ...group, discrete: { options: [] } }, []),
      ).toBeUndefined();
      expect(toLoadStatus(undefined, [])).toBeUndefined();
    });
  });

  it("shares setSlice with a caller that pages beside the bar", () => {
    expect(shared).toHaveProperty("setSlice", setSlice);
  });

  describe(countFilterNodes, () => {
    it("is the nodes sent, each value but a range's counting as one", () => {
      const rules: QueryFilterRule[] = [
        { field: "parity", operator: "IS", values: ["even", "odd"] },
        {
          field: "digits",
          negated: true,
          operator: "BETWEEN",
          values: ["1", ""],
        },
        { field: "title", operator: "CONTAINS", values: ["am", " "] },
      ];
      const sent = JSON.stringify(
        toQueryInput({ ...EMPTY_QUERY, filtering: { rules } }).filtering,
      );
      // The root, three conditions and one not, then three values.
      const nodes = sent.match(/"(?:and|condition|not)":/g) ?? [];

      expect(nodes).toHaveLength(5);
      expect(countFilterNodes(rules)).toBe(nodes.length + 3);
    });

    const rule = (
      values: readonly string[],
      operator: QueryOperator = "IS",
    ): QueryFilterRule => ({ field: "a", operator, values });

    // Each value counts, so no condition is sent more values than the cap.
    it.each<[string, QueryFilterRule[], number]>([
      ["no rules", [], 0],
      ["a rule still empty", [rule([])], 0],
      ["an unbounded range", [rule(["", ""], "BETWEEN")], 0],
      [
        "every kind of rule",
        [
          rule(["x", "y"]),
          { ...rule(["x"]), negated: true },
          rule(["1", ""], "BETWEEN"),
        ],
        8,
      ],
    ])("counts the parts of %s", (_name, rules, count) => {
      expect(countFilterNodes(rules)).toBe(count);
    });
  });
});
