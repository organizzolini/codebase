import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import * as shared from "../../../../../index";

import { SAMPLE_ATTRIBUTES } from "../../components/attribute-menu/attribute-menu.fixtures";
import { CATALOG, EMPTY_QUERY, FULL_QUERY } from "../../query-bar.fixtures";
import { toQueryInput } from "../../query-bar.utilities";
import type {
  QueryFilterRule,
  QueryOperator,
  QueryState,
} from "../../query-bar.types";
import { useQueryCatalog } from "./use-query-catalog";

const {
  countFilterNodes,
  isAttributeCatalog,
  listNamedAttributes,
  listUnloaded,
  nameOf,
  setSlice,
  toChanges,
  toFold,
  toRankedQuery,
} = renderHook(() => useQueryCatalog()).result.current;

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
  });

  describe("text values", () => {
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
    expect(
      renderHook(() => shared.useQueryCatalog()).result.current.setSlice,
    ).toBe(setSlice);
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
