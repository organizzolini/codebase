import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";

import { useFacetName } from "./use-facet-name";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type { Attribute } from "../../../../../attribute-menu/attribute-menu.types";
import type { FacetPlace } from "../../../../facet-actions.types";

const { indexAttributes, isPickedRule } = renderHook(() => useAttributeIndex())
  .result.current;
const { toFacetName: toFacetNameWith } = renderHook(() => useFacetName()).result
  .current;
const { listComparisons } = renderHook(() => useValueComparisons()).result
  .current;

const toFacetName = (
  index: Parameters<typeof toFacetNameWith>[0],
  query: Parameters<typeof toFacetNameWith>[1],
  place: FacetPlace,
): ReturnType<typeof toFacetNameWith> =>
  toFacetNameWith(index, query, { ...place, isPickedRule, listComparisons });

const EMPTY: QueryState = { display: [], layout: "table" };
const DAY: Attribute = {
  ...BARE_ATTRIBUTE,
  isFilterable: true,
  name: "made",
  parents: [{ order: 5, slug: "record" }],
  slug: "made",
  valueType: "DATE",
};
const index = indexAttributes([...SAMPLE_ATTRIBUTES, DAY]);

const nameRule = (rule: QueryFilterRule): ReturnType<typeof toFacetName> =>
  toFacetName(
    index,
    { ...EMPTY, filtering: { rules: [rule] } },
    { at: 0, strip: "filter" },
  );

describe("toFacetName", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-15T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [["2025-12-01", "2025-12-31"], "Dec 1, 2025 to Dec 31, 2025"],
    [["2025-12-01", "2026-01-31"], "Dec 1, 2025 to Jan 31, 2026"],
    [["2026-12-01", "2027-01-31"], "Dec 1, 2026 to Jan 31, 2027"],
    [["2027-03-01", ""], "from Mar 1, 2027"],
    [["", "2026-03-01"], "to Mar 1"],
    [["", ""], "value"],
    [[], "value"],
  ])("names the days %j with the years they need", (values, shown) => {
    expect(
      nameRule({ field: "made", operator: "BETWEEN", values }).values,
    ).toBe(shown);
  });

  it("counts what a root stands for", () => {
    const query = { ...EMPTY, grouping: { facets: ["look"] } };

    expect(toFacetName(index, query, { at: 0, strip: "group" })).toStrictEqual({
      name: "look (4)",
      operator: undefined,
      values: undefined,
    });
    // Only the attributes whose values a box can tick.
    expect(nameRule({ field: "look", operator: "ANY", values: [] }).name).toBe(
      "look (3)",
    );
  });

  it("names a group facet's step, and a sort facet by its attribute", () => {
    const query: QueryState = {
      ...EMPTY,
      grouping: { facets: ["weight-by-hundred"] },
      sorting: { facets: [{ field: "color", order: "DESCENDING" }] },
    };

    expect(toFacetName(index, query, { at: 0, strip: "group" })).toStrictEqual({
      name: "weight",
      operator: "By hundred",
      values: undefined,
    });
    expect(toFacetName(index, query, { at: 0, strip: "sort" }).name).toBe(
      "color",
    );
  });

  it.each([
    [false, ["10"], "is any of", "10–19"],
    [true, ["0", "other"], "is none of", "0–9, Other"],
    [false, ["0", "10", "other"], "is any of", "3 values"],
  ])(
    "names a step's ranges by the step, negated %s",
    (negated, values, words, shown) => {
      expect(
        nameRule({
          field: "weight-by-ten",
          negated,
          operator: "IS",
          values,
        }),
      ).toStrictEqual({ name: "By ten", operator: words, values: shown });
    },
  );

  it.each([
    ["IS", false, ["red"], "is any of", "red"],
    ["IS", true, ["red", "blue"], "is none of", "red, blue"],
    ["ALL_OF", false, ["red", "blue", "gold"], "is all of", "3 values"],
    ["ALL_OF", true, ["red"], "is not all of", "red"],
    ["IS", false, [], "is any of", "value"],
    ["ANY", false, [], "any value", undefined],
    ["ANY", true, [], "no value", undefined],
    ["ANY", false, ["red"], "any value except", "red"],
    ["ANY", true, ["red", "blue", "gold"], "no value except", "3 values"],
  ] as const)(
    "names %s negated %s over %j",
    (operator, negated, values, words, shown) => {
      expect(
        nameRule({ field: "color", negated, operator, values }),
      ).toStrictEqual({
        name: "color",
        operator: words,
        values: shown,
      });
    },
  );

  it.each([
    ["weight", "BETWEEN", false, ["5", "10"], "is between", "5 to 10"],
    ["weight", "BETWEEN", false, ["5", ""], "is between", "from 5"],
    ["weight", "BETWEEN", true, ["", "10"], "is not between", "to 10"],
    ["weight", "AT_LEAST", false, ["5"], "is at least", "5"],
    ["weight", "IS", true, ["5"], "is not", "5"],
    ["label", "CONTAINS", false, ["ab"], "contains", "“ab”"],
    ["label", "CONTAINS", true, ["ab"], "does not contain", "“ab”"],
    [
      "made",
      "BETWEEN",
      false,
      ["2026-12-01", "2026-12-31"],
      "is between",
      "Dec 1 to Dec 31",
    ],
    ["made", "BETWEEN", false, ["2026-12-01", ""], "is between", "from Dec 1"],
  ] as const)(
    "names %s %s negated %s over %j",
    (field, operator, negated, values, words, shown) => {
      expect(nameRule({ field, negated, operator, values })).toStrictEqual({
        name: field,
        operator: words,
        values: shown,
      });
    },
  );

  it("names what is not loaded by its slug", () => {
    expect(
      nameRule({ field: "tone", operator: "IS", values: ["warm"] }),
    ).toStrictEqual({
      name: "tone",
      operator: "is any of",
      values: "warm",
    });
    expect(
      nameRule({ field: "size", operator: "BETWEEN", values: ["1", ""] }),
    ).toStrictEqual({
      name: "size",
      operator: "is between",
      values: "from 1",
    });
    expect(
      toFacetName(
        index,
        { ...EMPTY, grouping: { facets: ["tone"] } },
        { at: 0, strip: "group" },
      ).name,
    ).toBe("tone");
  });

  it("names a metric that is not loaded by its own slug", () => {
    const query = { ...EMPTY, selecting: { attributes: ["metric:mean"] } };

    expect(
      toFacetName(indexAttributes([]), query, { at: 0, strip: "select" }).name,
    ).toBe("mean");
  });

  it("has no words for a place no longer there", () => {
    expect(toFacetName(index, EMPTY, { at: 0, strip: "sort" })).toStrictEqual({
      name: "",
      operator: undefined,
      values: undefined,
    });
  });

  it("counts none under a root with no attributes", () => {
    const bare = indexAttributes([
      { ...DAY, name: "bare", parents: [], slug: "bare" },
    ]);
    const query: QueryState = { ...EMPTY, grouping: { facets: ["bare"] } };

    expect(toFacetName(bare, query, { at: 0, strip: "group" }).name).toBe(
      "bare (0)",
    );
  });

  it("takes a filter for the attribute's own where a step shares its slug", () => {
    const shared = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      {
        ...DAY,
        groupingSteps: [
          {
            buckets: [{ name: "Early", slug: "early" }],
            name: "By kind",
            slug: "kind",
          },
        ],
      },
    ]);

    expect(shared.steps.get("kind")).toBe("made");
    expect(shared.ranged.has("kind")).toBe(false);
    expect(
      toFacetName(
        shared,
        {
          ...EMPTY,
          filtering: {
            rules: [{ field: "kind", operator: "IS", values: ["early"] }],
          },
        },
        { at: 0, strip: "filter" },
      ),
    ).toStrictEqual({
      name: "kind",
      operator: "is any of",
      values: "early",
    });
  });

  it("names a filter by its attribute where a step shares the slug", () => {
    const shared = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      { ...DAY, name: "tenfold", slug: "weight-by-ten", valueType: "NUMBER" },
    ]);
    const rules: QueryFilterRule[] = [
      { field: "weight-by-ten", operator: "IS", values: ["3"] },
    ];
    const query: QueryState = {
      ...EMPTY,
      filtering: { rules },
      grouping: { facets: ["weight-by-ten"] },
    };

    expect(toFacetName(shared, query, { at: 0, strip: "filter" }).name).toBe(
      "tenfold",
    );
    expect(toFacetName(shared, query, { at: 0, strip: "group" }).name).toBe(
      "weight",
    );
  });

  it("names the values a typed attribute is filtered by", () => {
    const valued = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      {
        ...DAY,
        name: "Heavy one",
        parents: [{ order: 1, slug: "weight" }],
        slug: "heavy",
        valueType: null,
      },
    ]);
    const rules: QueryFilterRule[] = [
      { field: "weight", operator: "IS", values: ["heavy"] },
    ];
    const query = { ...EMPTY, filtering: { rules } };

    expect(
      toFacetName(valued, query, { at: 0, strip: "filter" }),
    ).toStrictEqual({
      name: "weight",
      operator: "is any of",
      values: "Heavy one",
    });
  });
});
