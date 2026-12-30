import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../query-bar/components/attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributePicks } from "../../../query-bar/components/attribute-menu/hooks/use-attribute-picks/use-attribute-picks";
import { useFacetEdits } from "../../../query-bar/components/facet-actions/hooks/use-facet-edits/use-facet-edits";
import { BARE_ATTRIBUTE } from "../../../query-bar/query-bar.constants";
import {
  CATALOG,
  EMPTY_QUERY,
  FULL_QUERY,
  REQUIRED_CATALOG,
  ROWS,
} from "../../../query-bar/query-bar.fixtures";
import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { readQuery } from "../../query-link.utilities";
import { useQueryCatalog } from "../use-query-catalog/use-query-catalog";

import { useQuerySlices } from "./use-query-slices";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalog,
  QueryFilterNode,
  QueryFilterRule,
  QueryOperator,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type { QueryReadOptions } from "../../query-link.types";

const { countFilterNodes, toRankedQuery } = renderHook(() => useQueryCatalog())
  .result.current;
const {
  canScore,
  findRequired,
  findUnknownSlug,
  toChosen,
  withOpen,
  withRequiredFilters: withRequiredFiltersFrom,
} = renderHook(() => useQuerySlices()).result.current;
const { findOption } = renderHook(() => useQueryCatalog()).result.current;
const { keepRequired, toFacets } = renderHook(() => useAttributePicks()).result
  .current;

const withRequiredFilters = (
  state: QueryState,
  catalog: QueryCatalog,
): QueryState => withRequiredFiltersFrom(state, catalog, findOption);

const { removeFacet } = renderHook(() => useFacetEdits()).result.current;

const OPTIONS: QueryReadOptions = { layout: "grid", layouts: ["grid", "rows"] };

const EMPTY: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [],
  views: [],
};

const NOTHING_OPEN: QueryState = { display: [], layout: "grid" };

/** An attribute as an API sends one, with what a test gives it. */
function toSample(slug: string, facts: Partial<Attribute> = {}): Attribute {
  return {
    ...BARE_ATTRIBUTE,
    name: slug,
    slug,
    ...facts,
  };
}

/** A query as a router writes it into a link, one parameter per part. */
function writeQuery(query: Partial<QueryState>): Record<string, unknown> {
  const written = new URLSearchParams();

  for (const [key, part] of Object.entries<unknown>(query)) {
    written.set(key, JSON.stringify(part));
  }

  return Object.fromEntries(
    [...new URLSearchParams(written.toString())].map(
      ([key, text]): [string, unknown] => [key, JSON.parse(text)],
    ),
  );
}

describe("query-link utilities", () => {
  describe("any, all-of and number filters", () => {
    const filters = [
      ["any value", "ANY", []],
      ["any value with exceptions", "ANY", ["red", "blue"]],
      ["all of", "ALL_OF", ["red", "blue"]],
      ["more than", "GREATER_THAN", ["4"]],
      ["at least", "AT_LEAST", ["-4.5"]],
      ["less than", "LESS_THAN", ["0"]],
      ["at most", "AT_MOST", ["1e+21"]],
    ] as const;

    it.each(filters)(
      "reads back and sends %s: plain, reversed and joined by or",
      (_name, operator, values) => {
        const plain: QueryFilterRule = { field: "size", operator, values };
        const node: QueryFilterNode = {
          condition: { field: "size", operator, values: [...values] },
        };
        const either = { ...plain, either: "one" };
        const cases: [QueryFilterRule[], QueryFilterNode[], number][] = [
          [[plain], [node], values.length + 2],
          [[{ ...plain, negated: true }], [{ not: node }], values.length + 3],
          [
            [either, { ...either, negated: true }],
            [{ or: [node, { not: node }] }],
            2 * values.length + 5,
          ],
        ];

        for (const [rules, clauses, count] of cases) {
          const filtering = { rules };
          const read = readQuery(writeQuery({ filtering }), OPTIONS);

          expect(read.filtering).toStrictEqual(filtering);
          expect(toQueryInput(read).filtering).toStrictEqual({
            root: { and: clauses },
          });
          expect(countFilterNodes(rules)).toBe(count);
        }
      },
    );

    it("is finished without values only for any value", () => {
      const rule = { field: "color", values: [] };

      expect(countFilterNodes([{ ...rule, operator: "ANY" }])).toBe(2);

      for (const operator of ["ALL_OF", "IS", "AT_LEAST"] as const) {
        expect(countFilterNodes([{ ...rule, operator }])).toBe(0);
      }
    });

    it("meets and keeps a required filter with any value", () => {
      const any: QueryFilterRule = {
        field: "color",
        operator: "ANY",
        values: [],
      };
      const catalog: QueryCatalog = {
        ...EMPTY,
        attributes: [toSample("color", { isFilteringRequired: true })],
      };
      const { required } = findRequired([any], catalog);
      const other: QueryFilterRule = { ...any, operator: "IS", values: ["a"] };

      expect(required).toStrictEqual(new Set([any]));
      const { indexAttributes } = renderHook(() => useAttributeIndex()).result
        .current;
      const index = indexAttributes(catalog.attributes);
      const kept = { ...NOTHING_OPEN, filtering: { rules: [any] } };

      expect(
        removeFacet(index, kept, {
          at: 0,
          keepRequired,
          strip: "filter",
          toFacets,
        }),
      ).toBe(kept);
      // Its replacement meets the filter, so it may go.
      expect(
        removeFacet(
          index,
          { ...NOTHING_OPEN, filtering: { rules: [any, other] } },
          { at: 1, keepRequired, strip: "filter", toFacets },
        ).filtering,
      ).toStrictEqual({ rules: [any] });
      expect(
        withRequiredFilters(
          { ...NOTHING_OPEN, filtering: { rules: [any] } },
          catalog,
        ).filtering,
      ).toStrictEqual({ rules: [any] });
    });
  });

  describe(canScore, () => {
    it.each<[QueryOperator, boolean]>([
      ["MATCHES", true],
      ["STARTS_WITH", true],
      ["IS", false],
    ])("says whether text taking %s can be ranked", (operator, scores) => {
      expect(canScore([toSample("title", { operators: [operator] })])).toBe(
        scores,
      );
    });
  });

  describe(findUnknownSlug, () => {
    const catalog: QueryCatalog = {
      ...EMPTY,
      attributes: [
        toSample("narrow", { isFilterable: true }),
        toSample("nest", { isGroupable: true }),
        toSample("shown", { isSelectable: true, isSortable: true }),
      ],
      metrics: [{ name: "Mean", slug: "mean" }],
      sorts: [{ name: "Count", slug: "count" }],
    };
    const query: QueryState = { display: [], layout: "grid" };

    it("finds nothing in a query the catalog holds, relevance included", () => {
      const scored: QueryCatalog = {
        ...catalog,
        attributes: [
          ...catalog.attributes,
          toSample("title", {
            isFilterable: true,
            operators: ["CONTAINS", "MEANS"],
          }),
        ],
      };

      expect(
        findUnknownSlug(scored, {
          ...query,
          filtering: {
            rules: [{ field: "narrow", operator: "IS", values: ["a"] }],
          },
          grouping: { facets: ["nest"] },
          selecting: { attributes: ["shown"], metrics: ["mean"] },
          sorting: {
            facets: [
              { field: "shown", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
              { field: "relevance", order: "DESCENDING" },
            ],
          },
        }),
      ).toBeUndefined();
    });

    it.each([
      ["no text attribute", []],
      [
        "no scored operator",
        [toSample("title", { isFilterable: true, operators: ["IS"] })],
      ],
    ])("does not know relevance with %s", (_what, added) => {
      expect(
        findUnknownSlug(
          { ...catalog, attributes: [...catalog.attributes, ...added] },
          {
            ...query,
            sorting: {
              facets: [{ field: "relevance", order: "DESCENDING" }],
            },
          },
        ),
      ).toStrictEqual({ kind: "field", slug: "relevance" });
    });

    it.each(["ALL_OF", "ANY"] as const)(
      "takes an %s filter for a pick",
      (operator) => {
        const rules = [{ field: "gone", operator, values: [] }];

        expect(
          findUnknownSlug(catalog, { ...query, filtering: { rules } }),
        ).toStrictEqual({
          kind: "group",
          slug: "gone",
        });
      },
    );

    it.each<[string, Partial<QueryState>, string, string]>([
      [
        "a picked filter",
        {
          filtering: {
            rules: [{ field: "nest", operator: "IS", values: [] }],
          },
        },
        "group",
        "nest",
      ],
      [
        "a compared filter",
        {
          filtering: {
            rules: [{ field: "gone", operator: "CONTAINS", values: [] }],
          },
        },
        "field",
        "gone",
      ],
      ["a facet", { grouping: { facets: ["narrow"] } }, "group", "narrow"],
      ["a selection", { selecting: { attributes: ["nest"] } }, "field", "nest"],
      [
        "a sort",
        { sorting: { facets: [{ field: "gone", order: "ASCENDING" }] } },
        "field",
        "gone",
      ],
      [
        "a metric",
        { selecting: { attributes: [], metrics: ["gone"] } },
        "metric",
        "gone",
      ],
    ])("names the slug of %s the catalog lacks", (_name, part, kind, slug) => {
      expect(findUnknownSlug(catalog, { ...query, ...part })).toStrictEqual({
        kind,
        slug,
      });
    });
  });

  describe(withOpen, () => {
    it("opens a heading at its first page", () => {
      expect(withOpen(NOTHING_OPEN, ["a/x", "b/y"], true).open).toStrictEqual({
        "a/x>b/y": 1,
      });
    });

    it("closes a heading and what it holds, leaving no empty open", () => {
      const state = {
        ...NOTHING_OPEN,
        open: { "a/x": 2, "a/x-b": 4, "a/x>b/y": 3 },
      };

      expect(withOpen(state, ["a/x"], false).open).toStrictEqual({
        "a/x-b": 4,
      });
      expect(withOpen(state, ["a/x-b"], false).open).not.toHaveProperty(
        "a/x-b",
      );
      expect(
        withOpen({ ...NOTHING_OPEN, open: { "a/x": 1 } }, ["a/x"], false),
      ).toStrictEqual(NOTHING_OPEN);
    });
  });

  describe(toChosen, () => {
    const defaults = {
      selecting: { attributes: ["weight"] },
      sorting: {
        facets: [{ field: "count", order: "DESCENDING" as const }],
      },
    };
    const value = { display: [], layout: "grid", viewing: { view: "v" } };
    const cleared = { ...value, sorting: { facets: [] } };

    it("leaves out the defaults a change comes back with", () => {
      expect(
        toChosen({ ...value, ...defaults }, value, defaults),
      ).toStrictEqual(value);
    });

    it("leaves out a selection equal to the default, though not the same one", () => {
      const next = {
        ...value,
        selecting: { attributes: ["weight"] },
        sorting: defaults.sorting,
      };

      expect(toChosen(next, value, defaults)).toStrictEqual(value);
    });

    it("keeps the default's attributes in another order", () => {
      const next = {
        ...value,
        selecting: { attributes: ["b", "a"] },
        sorting: defaults.sorting,
      };

      expect(
        toChosen(next, value, {
          ...defaults,
          selecting: { attributes: ["a", "b"] },
        }).selecting,
      ).toStrictEqual(next.selecting);
    });

    it("keeps what the reader chose", () => {
      const chosen = {
        ...value,
        selecting: { attributes: [] },
        sorting: {
          facets: [{ field: "weight", order: "ASCENDING" as const }],
        },
      };

      expect(toChosen(chosen, value, defaults)).toStrictEqual(chosen);
    });

    it("writes the removal of a view's sort, which its absence would restore", () => {
      const next = { ...value, selecting: defaults.selecting };

      expect(toChosen(next, value, defaults)).toStrictEqual(cleared);
      expect(toChosen(cleared, cleared, defaults).sorting).toStrictEqual({
        facets: [],
      });
    });

    it("lets a view's sort return once a relevance sort is cleared", () => {
      const ranked = {
        ...value,
        sorting: {
          facets: [{ field: "relevance", order: "DESCENDING" as const }],
        },
      };
      const next = toRankedQuery({ ...ranked, selecting: defaults.selecting });

      expect(toChosen(next, ranked, defaults)).toStrictEqual(value);
    });

    it("forgets that removal once the view changes", () => {
      const next = {
        ...cleared,
        selecting: defaults.selecting,
        viewing: { view: "w" },
      };

      expect(toChosen(next, cleared, defaults)).toStrictEqual({
        ...value,
        viewing: { view: "w" },
      });
    });
  });

  describe("toChosen before the defaults are read", () => {
    const value: QueryState = { display: [], layout: "grid" };
    const sorting = {
      facets: [{ field: "weight", order: "ASCENDING" as const }],
    };

    it("never takes the lack of a slice for its removal", () => {
      const next: QueryState = {
        ...value,
        grouping: { facets: [] },
        layout: "rows",
        selecting: { attributes: [] },
        sorting: { facets: [] },
      };

      expect(toChosen(next, value, undefined)).toStrictEqual({
        ...value,
        layout: "rows",
      });
    });

    it("keeps what the link names, a removal included", () => {
      const named: QueryState = {
        ...value,
        grouping: { facets: ["kind"] },
        selecting: { attributes: [], metrics: ["count"] },
        sorting: { facets: [] },
      };

      expect(toChosen(named, named, undefined)).toStrictEqual(named);
    });

    it("writes the removal of what the link named, unless the view changes", () => {
      const named: QueryState = {
        ...value,
        grouping: { facets: ["kind"] },
        selecting: { attributes: ["weight"] },
        sorting,
      };

      expect(toChosen(value, named, undefined)).toStrictEqual({
        ...value,
        grouping: { facets: [] },
        selecting: { attributes: [] },
        sorting: { facets: [] },
      });

      const viewed = { ...value, viewing: { view: "w" } };

      expect(toChosen(viewed, named, undefined)).toStrictEqual(viewed);
    });

    it("lets the unread sort return once a relevance sort is cleared", () => {
      const ranked: QueryState = {
        ...value,
        sorting: { facets: [{ field: "relevance", order: "DESCENDING" }] },
      };

      expect(toChosen(value, ranked, undefined)).toStrictEqual(value);
    });
  });

  describe("toChosen's grouping", () => {
    const grouping = { facets: ["kind"] };
    const defaults = { grouping, selecting: { attributes: ["weight"] } };
    const value: QueryState = {
      display: [],
      layout: "grid",
      viewing: { view: "v" },
    };

    it("leaves out the default, and keeps another", () => {
      const other = { ...value, grouping: { facets: ["color"] } };

      expect(
        toChosen({ ...value, grouping: { facets: ["kind"] } }, value, defaults),
      ).not.toHaveProperty("grouping");
      expect(toChosen(other, value, defaults).grouping).toStrictEqual(
        other.grouping,
      );
    });

    it("keeps its place in the link where there is no default", () => {
      const next: QueryState = {
        display: [],
        grouping,
        layout: "grid",
        open: { kind: 1 },
      };

      expect(
        Object.keys(toChosen(next, value, { selecting: { attributes: [] } })),
      ).toStrictEqual(["display", "grouping", "layout", "open", "selecting"]);
    });

    it("writes the default's removal, unless the view changes", () => {
      expect(toChosen(value, value, defaults).grouping).toStrictEqual({
        facets: [],
      });
      expect(
        toChosen({ ...value, viewing: { view: "w" } }, value, defaults),
      ).not.toHaveProperty("grouping");
    });
  });

  describe("withRequiredFilters", () => {
    const read = (search: Record<string, unknown>): QueryState =>
      withRequiredFilters(
        readQuery(search, { layout: "table", layouts: ["table"] }),
        REQUIRED_CATALOG,
      );

    it("returns the very query when nothing is missing", () => {
      const value: QueryState = {
        ...EMPTY_QUERY,
        filtering: { rules: [{ ...ROWS, negated: true }] },
      };

      expect(withRequiredFilters(value, REQUIRED_CATALOG)).toBe(value);
      expect(withRequiredFilters(FULL_QUERY, CATALOG)).toBe(FULL_QUERY);
    });

    it("gives a link with no such rule the default", () => {
      expect(read({}).filtering).toStrictEqual({ rules: [ROWS] });
    });

    describe("a link naming a view", () => {
      const rule: QueryFilterRule = {
        field: "parity",
        operator: "IS",
        values: ["even"],
      };
      const catalog: QueryCatalog = {
        ...REQUIRED_CATALOG,
        views: [
          {
            children: [
              {
                name: "Even",
                query: { filtering: { rules: [rule] } },
                slug: "even",
              },
            ],
            name: "Patterns",
            slug: "patterns",
          },
        ],
      };
      const viewed: QueryState = { ...EMPTY_QUERY, viewing: { view: "even" } };

      it("keeps the view's own rules beside the default", () => {
        expect(withRequiredFilters(viewed, catalog).filtering).toStrictEqual({
          rules: [ROWS, rule],
        });
      });

      it("leaves out the view's rules once the link has its own", () => {
        const value = { ...viewed, filtering: { rules: [ROWS] } };

        expect(withRequiredFilters(value, catalog)).toBe(value);
      });

      it("gives a view the catalog lacks the default alone", () => {
        const value = { ...viewed, viewing: { view: "missing" } };

        expect(withRequiredFilters(value, catalog).filtering).toStrictEqual({
          rules: [ROWS],
        });
      });
    });

    it.each<[string, QueryFilterRule]>([
      ["an alternative", { ...ROWS, either: "search", values: ["5"] }],
      ["a rule with no value", { ...ROWS, values: [""] }],
    ])("puts the default before %s", (_case, rule) => {
      expect(read({ filtering: { rules: [rule] } }).filtering).toStrictEqual({
        rules: [ROWS, rule],
      });
    });

    it.each([
      ["twice", [ROWS, { ...ROWS, values: ["5"] }]],
      ["with another operator", [{ ...ROWS, operator: "CONTAINS" as const }]],
      ["with an unknown value", [{ ...ROWS, values: ["99"] }]],
    ])("keeps a link's rules naming it %s", (_case, rules) => {
      expect(read({ filtering: { rules } }).filtering).toStrictEqual({ rules });
    });

    it("gives the default to a link whose rule cannot be read", () => {
      const rule = { field: "rows", operator: "EQ", values: ["4"] };

      expect(read({ filtering: { rules: [rule] } }).filtering).toStrictEqual({
        rules: [ROWS],
      });
    });
  });

  describe("a catalog of attributes", () => {
    const catalog: QueryCatalog = {
      attributes: SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "status"
          ? {
              ...attribute,
              defaultFilter: { operator: "IS" as const, values: ["open"] },
            }
          : attribute,
      ),
      displays: [],
      layouts: [],
      sorts: [{ name: "Count", slug: "count" }],
      views: [],
    };
    const empty: QueryState = { display: [], layout: "table" };
    const open = { field: "status", operator: "IS", values: ["open"] } as const;

    it("adds each required filter from its default, and keeps it", () => {
      const filled = withRequiredFilters(empty, catalog);
      const rule = filled.filtering?.rules[0] ?? open;

      expect(filled.filtering?.rules).toStrictEqual([open]);
      expect(findRequired([rule], catalog).required.has(rule)).toBe(true);
      expect(findRequired([rule], catalog).only).toContain(rule);
      expect(withRequiredFilters(filled, catalog)).toBe(filled);
    });

    it("knows roots, attributes and grouping steps where each strip offers them", () => {
      expect(
        findUnknownSlug(catalog, {
          ...empty,
          filtering: {
            rules: [
              { field: "look", operator: "IS", values: ["red"] },
              { field: "color", operator: "IS", values: ["red"] },
              { field: "weight", operator: "BETWEEN", values: ["1", "2"] },
            ],
          },
          grouping: { facets: ["look", "weight-by-ten", "color"] },
          sorting: {
            facets: [
              { field: "look", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
            ],
          },
        }),
      ).toBeUndefined();
    });

    it.each([
      ["group", { grouping: { facets: ["label"] } }, "label"],
      [
        "field",
        {
          sorting: { facets: [{ field: "kind", order: "ASCENDING" as const }] },
        },
        "kind",
      ],
      ["field", { selecting: { attributes: ["color"] } }, "color"],
      [
        "group",
        {
          filtering: {
            rules: [
              { field: "red", operator: "IS" as const, values: ["gold"] },
            ],
          },
        },
        "red",
      ],
      [
        "field",
        {
          filtering: {
            rules: [
              { field: "red", operator: "BETWEEN" as const, values: ["1"] },
            ],
          },
        },
        "red",
      ],
    ])("names a %s the strip does not offer", (kind, query, slug) => {
      expect(findUnknownSlug(catalog, { ...empty, ...query })).toStrictEqual({
        kind,
        slug,
      });
    });
  });

  describe("a link's ready-made ranges", () => {
    const catalog: QueryCatalog = {
      attributes: [
        {
          ...BARE_ATTRIBUTE,
          groupingSteps: [
            {
              buckets: [{ name: "0–9", slug: "0" }],
              name: "By ten",
              slug: "size-by-ten",
            },
            { name: "Plain", slug: "size-plain" },
          ],
          isFilterable: true,
          name: "Size",
          slug: "size",
          valueType: "NUMBER",
        },
      ],
      displays: [],
      layouts: [],
      views: [],
    };
    const find = (field: string): unknown =>
      findUnknownSlug(catalog, {
        display: [],
        filtering: { rules: [{ field, operator: "IS", values: ["0"] }] },
        layout: "table",
      });

    it("knows a step with buckets in Filter, and no other", () => {
      expect(find("size-by-ten")).toBeUndefined();
      expect(find("size-plain")).toStrictEqual({
        kind: "group",
        slug: "size-plain",
      });
      expect(find("size-by-two")).toStrictEqual({
        kind: "group",
        slug: "size-by-two",
      });
    });
  });
});
