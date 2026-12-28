import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import * as shared from "../../../../../index";
import { SAMPLE_ATTRIBUTES } from "../../../query-bar/components/attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributeStrip } from "../../../query-bar/components/bar-strips/components/attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip";
import {
  CATALOG,
  EMPTY_QUERY,
  FULL_QUERY,
} from "../../../query-bar/query-bar.fixtures";
import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { useQuerySlices } from "../use-query-slices/use-query-slices";

import { useQueryCatalog } from "./use-query-catalog";

import type {
  QueryFilterRule,
  QueryOperator,
  QuerySortLevel,
  QueryState,
} from "../../../query-bar/query-bar.types";

const {
  countFilterNodes,
  listNamedAttributes,
  listUnloaded,
  nameOf,
  setSlice,
  toRankedQuery,
} = renderHook(() => useQueryCatalog()).result.current;
const { canScore } = renderHook(() => useQuerySlices()).result.current;

const toDrawing = (
  catalog: Parameters<typeof toDrawingWith>[0],
  value: Parameters<typeof toDrawingWith>[1],
): ReturnType<typeof toDrawingWith> => toDrawingWith(catalog, value, canScore);
const { toDrawing: toDrawingWith } = renderHook(() => useAttributeStrip())
  .result.current;

describe("query-bar utilities", () => {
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
      const rules: QueryFilterRule[] = [
        { field: "color", operator: "IS", values: ["red"] },
        { field: "size", operator: "IS", values: ["4"] },
      ];

      expect(
        listNamedAttributes({ ...EMPTY_QUERY, filtering: { rules } }, [
          "color",
        ]),
      ).toStrictEqual(["size"]);
    });
  });

  describe(listUnloaded, () => {
    it("lists the categories with nothing beneath them", () => {
      const unloaded = listUnloaded({
        ...CATALOG,
        attributes: SAMPLE_ATTRIBUTES,
      });

      expect(unloaded.has("red")).toBe(true);
      expect(unloaded.has("color")).toBe(false);
      expect(unloaded.has("label")).toBe(false);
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

  describe("toChosenBeside", () => {
    const toChosenBeside = (
      levels: readonly QuerySortLevel[],
      fallback: QuerySortLevel,
      sets: readonly (readonly string[])[],
    ): readonly QuerySortLevel[] | undefined => {
      const { chosen, standing: kept } = toDrawing(
        {
          ...CATALOG,
          attributes: [],
          defaultSort: fallback,
          exclusiveSorts: sets,
        },
        { ...EMPTY_QUERY, sorting: { levels } },
      );

      return kept && chosen;
    };
    const standing = { field: "number", order: "ASCENDING" } as const;
    const digits = { field: "digits", order: "DESCENDING" } as const;
    const sets = [["number", "name"]];

    it("keeps what stands before a default written last", () => {
      expect(toChosenBeside([digits, standing], standing, sets)).toStrictEqual([
        digits,
      ]);
      expect(toChosenBeside([digits], standing, sets)).toStrictEqual([digits]);
    });

    it("gives none once the default is chosen ahead of another", () => {
      expect(
        toChosenBeside([standing, digits], standing, sets),
      ).toBeUndefined();
    });

    it("gives none once a sort of its set replaces it, or no set holds it", () => {
      const name = { field: "name", order: "ASCENDING" } as const;

      expect(toChosenBeside([name], standing, sets)).toBeUndefined();
      expect(toChosenBeside([digits], standing, [])).toBeUndefined();
    });
  });

  describe("toOverReason", () => {
    const { toOverReason } = renderHook(() => useQueryCatalog()).result.current;
    const { indexAttributes } = renderHook(() => useAttributeIndex()).result
      .current;
    const index = indexAttributes(SAMPLE_ATTRIBUTES);
    const EMPTY: QueryState = { display: [], layout: "table" };
    const GROUPED: QueryState = { ...EMPTY, grouping: { levels: ["place"] } };

    it("counts a sort's reach as the API does: once each, disabled too", () => {
      const sort = { index, query: EMPTY, strip: "sort" as const };
      const sorted = (...fields: string[]): QueryState => ({
        ...EMPTY,
        sorting: {
          levels: fields.map((field) => ({ field, order: "ASCENDING" })),
        },
      });

      expect(
        toOverReason({ ...sort, reach: 4 }, sorted("look", "color"), [0, 0]),
      ).toBeUndefined();
      expect(
        toOverReason({ ...sort, reach: 1 }, sorted("record"), [0, 0]),
      ).toBe("Sorting limit reached: attributes 1.");
    });

    it("refuses only what passes the maximum and grows", () => {
      const filter = {
        index,
        maximum: 2,
        query: EMPTY,
        strip: "filter" as const,
      };
      const group = {
        index,
        maximum: 0,
        query: GROUPED,
        strip: "group" as const,
      };

      expect(toOverReason(filter, EMPTY, [3, 1])).toBe(
        "Filter limit reached: 2 parts.",
      );
      expect(toOverReason(filter, EMPTY, [3, 3])).toBeUndefined();
      expect(toOverReason(group, GROUPED, [0, 0])).toBeUndefined();
      expect(toOverReason({ ...group, query: EMPTY }, GROUPED, [0, 0])).toBe(
        "Grouping limit reached: levels 0.",
      );
    });
  });

  describe("toFirstPage", () => {
    it("keeps the size held, and writes none for the default one", () => {
      const { toFirstPage } = renderHook(() => useQueryCatalog()).result
        .current;

      expect(toFirstPage({ page: 3, size: 250 }, 100)).toStrictEqual({
        page: 1,
        size: 250,
      });
      expect(toFirstPage({ page: 3, size: 100 }, 100)).toBeUndefined();
      expect(toFirstPage(undefined)).toBeUndefined();
    });
  });

  describe("toStatedLevels", () => {
    const { toStatedLevels } = renderHook(() => useQueryCatalog()).result
      .current;

    it("states none for no level, or for the default's", () => {
      expect(toStatedLevels()).toBeUndefined();
      expect(toStatedLevels([])).toBeUndefined();
      expect(toStatedLevels(["kind"], ["kind"])).toBeUndefined();
    });

    it("states any others", () => {
      expect(
        toStatedLevels(["kind", "color"], ["color", "kind"]),
      ).toStrictEqual({ levels: ["kind", "color"] });
    });
  });
});
