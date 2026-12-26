import { describe, expect, expectTypeOf, it, vi } from "vitest";

import * as shared from "../../../index";

import { SAMPLE_ATTRIBUTES } from "./components/attribute-menu/attribute-menu.fixtures";
import { CATALOG, EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import {
  countFilterNodes,
  hasScoredRule,
  isAttributeCatalog,
  listNamedAttributes,
  listUnloaded,
  nameOf,
  setSlice,
  toChanges,
  toFold,
  toQueryInput,
  toRankedQuery,
} from "./query-bar.utilities";

import type {
  QueryFilterRule,
  QueryInputShape,
  QueryOperator,
  QueryState,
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
  describe(isAttributeCatalog, () => {
    it("tells the shared attribute shape from the old one", () => {
      const empty = { displays: [], layouts: [], views: [] };

      expect(
        isAttributeCatalog({ ...empty, attributes: SAMPLE_ATTRIBUTES }),
      ).toBe(true);
      expect(isAttributeCatalog(CATALOG)).toBe(false);
      expect(isAttributeCatalog({ ...empty, attributes: [] })).toBe(false);
    });
  });

  describe(nameOf, () => {
    it("names the option, else falls back to the slug", () => {
      const options = [{ name: "Table", slug: "table" }];

      expect(nameOf(options, "table")).toBe("Table");
      expect(nameOf(options, "cards")).toBe("cards");
    });

    it("names an option at any depth", () => {
      const children = [{ name: "Deep", slug: "deep" }];

      expect(
        nameOf([{ children, name: "Folder", slug: "folder" }], "deep"),
      ).toBe("Deep");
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

    it.each<[QueryOperator, QueryOperator, boolean]>([
      ["CONTAINS", "IS", true],
      ["IS", "STARTS_WITH", true],
      ["IS", "ANY", false],
      ["GTE", "IS", false],
    ])("reads %s or %s as %s", (first, second, scored) => {
      const rules = [first, second].map((operator, index) => ({
        either: "or-1",
        field: `field-${index}`,
        operator,
        values: ["1"],
      }));

      expect(hasScoredRule({ ...EMPTY_QUERY, filtering: { rules } })).toBe(
        scored,
      );
    });
  });

  describe("alternatives", () => {
    const alternative = (
      field: string,
      values: string[] = ["am"],
    ): QueryFilterRule => ({
      either: "search",
      field,
      operator: "CONTAINS",
      values,
    });
    const node = (field: string): object => ({
      condition: { field, operator: "CONTAINS", values: ["am"] },
    });
    const { either: _either, ...required } = alternative("c");
    const read = (rules: QueryFilterRule[]): QueryState => ({
      ...EMPTY_QUERY,
      filtering: { rules },
    });

    it("scores two alternatives, but none that is excluded", () => {
      const excluded = { ...alternative("b"), negated: true };

      expect(hasScoredRule(read([alternative("a"), alternative("b")]))).toBe(
        true,
      );
      expect(hasScoredRule(read([excluded, excluded]))).toBe(false);
    });

    it("sends rules of one name as any, beside those required", () => {
      const rules = [alternative("a"), required, alternative("b")];

      expect(toQueryInput(read(rules)).filtering).toStrictEqual({
        root: { and: [{ or: [node("a"), node("b")] }, node("c")] },
      });
      // Two nodes a condition, the root, and the or.
      expect(countFilterNodes(rules)).toBe(8);
      expect(hasScoredRule(read(rules))).toBe(true);
    });

    it("requires the only one with a value", () => {
      const rules = [alternative("a"), alternative("b", [" "])];

      expect(toQueryInput(read(rules)).filtering).toStrictEqual({
        root: { and: [node("a")] },
      });
      expect(countFilterNodes(rules)).toBe(3);
      expect(hasScoredRule(read(rules))).toBe(false);
    });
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

  describe(listNamedAttributes, () => {
    it.each(["IS", "ALL_OF", "ANY"] as const)(
      "names the attribute whose options an %s rule picks",
      (operator) => {
        const rules = [{ field: "color", operator, values: ["red"] }];

        expect(
          listNamedAttributes({ ...EMPTY_QUERY, filtering: { rules } }),
        ).toStrictEqual(["color"]);
      },
    );

    it("names none for a rule with no options picked or one comparing", () => {
      const rules: QueryFilterRule[] = [
        { field: "color", operator: "ANY", values: [] },
        { field: "size", operator: "AT_LEAST", values: ["4"] },
      ];

      expect(
        listNamedAttributes({ ...EMPTY_QUERY, filtering: { rules } }),
      ).toStrictEqual([]);
    });

    it("leaves out the ones it is told to skip", () => {
      expect(
        listNamedAttributes(
          { ...EMPTY_QUERY, grouping: { lists: [["color/red", "size/4"]] } },
          ["color"],
        ),
      ).toStrictEqual(["size"]);
    });
  });

  describe(listUnloaded, () => {
    it("lists the shared categories with nothing beneath them", () => {
      const unloaded = listUnloaded({
        ...CATALOG,
        attributes: SAMPLE_ATTRIBUTES,
      });

      expect(unloaded.has("red")).toBe(true);
      expect(unloaded.has("color")).toBe(false);
      expect(unloaded.has("label")).toBe(false);
    });

    it("lists the old options still to be read", () => {
      const unloaded = listUnloaded({
        ...CATALOG,
        attributes: [
          { discrete: {}, name: "Tag", slug: "tag", strips: ["filter"] },
          {
            discrete: { options: [] },
            name: "Kind",
            slug: "kind",
            strips: ["filter"],
          },
        ],
      });

      expect([...unloaded]).toStrictEqual(["tag"]);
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

  describe(toQueryInput, () => {
    it("asks for the first offered size when 50 is not one", () => {
      expect(toQueryInput(EMPTY_QUERY, [10, 20]).pagination.size).toBe(10);
      expect(toQueryInput(EMPTY_QUERY, [25, 50]).pagination.size).toBe(50);
      expect(toQueryInput(FULL_QUERY, [10]).pagination.size).toBe(25);
    });

    it("sends a range turned outside as its negation", () => {
      const condition = {
        field: "digits",
        operator: "BETWEEN" as const,
        values: ["3", "5"],
      };

      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: { rules: [{ ...condition, negated: true }] },
        }).filtering,
      ).toStrictEqual({ root: { and: [{ not: { condition } }] } });
    });

    it("leaves out an outside range with no bound", () => {
      expect(
        toQueryInput({
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              {
                field: "digits",
                negated: true,
                operator: "BETWEEN",
                values: ["", ""],
              },
            ],
          },
        }),
      ).not.toHaveProperty("filtering");
    });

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
    ): QueryFilterRule => ({
      field: "a",
      operator,
      values,
    });

    // A request has no negative comparison: it sends the positive under `not`.
    it.each<[string, QueryFilterRule, number]>([
      ["does not equal", rule(["1"], "NEQ"), 4],
      ["is not between", rule(["1", "2"], "NOT_BETWEEN"), 3],
      ["negated does not equal", { ...rule(["1"], "NEQ"), negated: true }, 3],
      [
        "negated is not between",
        { ...rule(["1", "2"], "NOT_BETWEEN"), negated: true },
        2,
      ],
    ])("counts the not of %s", (_name, one, count) => {
      expect(countFilterNodes([one])).toBe(count);
    });

    // Each value counts, so no condition is sent more values than the cap.
    it.each<[string, QueryFilterRule[], number]>([
      ["no rules", [], 0],
      ["a rule still empty", [rule([])], 0],
      ["an unbounded range", [rule(["", ""], "BETWEEN")], 0],
      [
        "an unbounded outside range",
        [{ ...rule(["", ""], "BETWEEN"), negated: true }],
        0,
      ],
      [
        "an outside range",
        [{ ...rule(["1", ""], "BETWEEN"), negated: true }],
        3,
      ],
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

  describe("comparison rules", () => {
    const query = (
      operator: "EQ" | "NOT_BETWEEN",
      values: string[],
    ): QueryState => ({
      ...EMPTY_QUERY,
      filtering: { rules: [{ field: "hour", operator, values }] },
    });

    it("sends nothing while a comparison has no value", () => {
      expect(toQueryInput(query("EQ", []))).not.toHaveProperty("filtering");
    });

    it("refuses to send a worded comparison, which no node holds", () => {
      expect(() => toQueryInput(query("EQ", ["9"]))).toThrow(
        "No filter node compares hour.",
      );
    });

    it.each([
      ["EQ", 3],
      ["NOT_BETWEEN", 3],
    ] as const)("counts %s as %i nodes", (operator, count) => {
      expect(
        countFilterNodes(
          query(operator, ["1", "2"].slice(0, operator === "EQ" ? 1 : 2))
            .filtering?.rules ?? [],
        ),
      ).toBe(count);
    });
  });
});
