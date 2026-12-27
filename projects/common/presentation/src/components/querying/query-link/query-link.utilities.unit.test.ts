import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../query-bar/components/attribute-menu/attribute-menu.fixtures";
import {
  CATALOG,
  EMPTY_QUERY,
  FULL_QUERY,
  REQUIRED_CATALOG,
  ROWS,
} from "../query-bar/query-bar.fixtures";
import {
  countFilterNodes,
  hasScoredRule,
  toQueryInput,
  toRankedQuery,
} from "../query-bar/query-bar.utilities";

import {
  canScore,
  findRequired,
  findUnknownSlug,
  fitOpen,
  isRequiredRule,
  keepRequired,
  readQuery,
  toChosen,
  toLevelPage,
  withOpen,
  withRequiredFilters,
} from "./query-link.utilities";

import type {
  AttributeCatalog,
  QueryCatalog,
  QueryFilterNode,
  QueryFilterRule,
  QueryOperator,
  QueryState,
} from "../query-bar/query-bar.types";
import type { QueryReadOptions } from "./query-link.types";

const OPTIONS: QueryReadOptions = { layout: "grid", layouts: ["grid", "rows"] };

const EMPTY: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [],
  views: [],
};

const NOTHING_OPEN: QueryState = { display: [], layout: "grid" };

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
  describe(toLevelPage, () => {
    const paged: QueryState = {
      ...NOTHING_OPEN,
      pagination: { page: 4, size: 25 },
    };

    it("takes the query's page at the top", () => {
      expect(toLevelPage(paged, [], 50)).toStrictEqual({
        page: 4,
        query: paged,
        size: 25,
      });
    });

    it("starts an opened heading at page 1 with the query's size", () => {
      const level = toLevelPage(paged, ["color/red"], 50);

      expect(level.page).toBe(1);
      expect(level.query.pagination).toStrictEqual({ page: 1, size: 25 });
    });

    it("reads an opened heading's page from the query, by its path", () => {
      const open = { ...paged, open: { "color/red>shape/round": 3 } };

      expect(toLevelPage(open, ["color/red", "shape/round"], 50).page).toBe(3);
    });

    it.each([[[]], [["color/red"]]])(
      "names the default size at %j when the query names none",
      (path) => {
        const level = toLevelPage(NOTHING_OPEN, path, 10);

        expect(level.size).toBe(10);
        expect(level.query.pagination).toStrictEqual({ page: 1, size: 10 });
      },
    );
  });

  describe(readQuery, () => {
    it("falls back to the defaults for a link that holds nothing valid", () => {
      const query = readQuery(
        {
          display: "mean",
          grouping: 3,
          layout: 5,
          pagination: { page: 0, size: 50 },
        },
        OPTIONS,
      );

      expect(query).toMatchObject({ display: [], layout: "grid" });
      expect(query.grouping).toBeUndefined();
      expect(query.pagination).toBeUndefined();
    });

    it("keeps a layout it knows and replaces one it does not", () => {
      expect(readQuery({ layout: "rows" }, OPTIONS).layout).toBe("rows");
      expect(readQuery({ layout: "globe" }, OPTIONS).layout).toBe("grid");
    });

    it("drops a selection of the old shape", () => {
      const search = { selecting: { fields: ["weight"], tags: ["prime"] } };

      expect(readQuery(search, OPTIONS).selecting).toBeUndefined();
    });

    it("returns a written query whole, with every kind of rule", () => {
      const text = ["a/b", "c,d", 'say "e"', "ā", " spaced "];
      const query: QueryState = {
        display: ["notes"],
        filtering: {
          rules: [
            { field: "color", negated: true, operator: "IS", values: ["red"] },
            { field: "weight", operator: "BETWEEN", values: ["", "9"] },
            { field: "title", operator: "CONTAINS", values: text },
            { field: "title", operator: "STARTS_WITH", values: text },
            { field: "title", operator: "MATCHES", values: text },
            { field: "title", operator: "MEANS", values: text },
            { field: "title", operator: "SIMILAR_TO", values: text },
            { field: "title", operator: "IS", values: text },
            { field: "color", operator: "IS", values: [] },
            { field: "title", operator: "CONTAINS", values: [] },
          ],
        },
        folded: ["sort", "group"],
        grouping: { filters: ["color/red"], levels: ["color"] },
        layout: "rows",
        open: { "color/red>shape/round": 3 },
        pagination: { page: 2, size: 25 },
        selecting: { attributes: ["weight"], metrics: ["mean"] },
        sorting: { levels: [{ field: "weight", order: "DESCENDING" }] },
        viewing: { view: "by-color" },
      };

      expect(readQuery(writeQuery(query), OPTIONS)).toStrictEqual(query);
    });

    it.each([0.000_000_1, -0.000_000_15, 1e21, -1.5e300, 123_456.789, -4, 0])(
      "reads back the bound written for %d",
      (bound) => {
        const rules: QueryFilterRule[] = [
          {
            field: "weight",
            operator: "BETWEEN",
            values: [String(bound), String(bound)],
          },
        ];

        expect(
          readQuery(writeQuery({ filtering: { rules } }), OPTIONS).filtering,
        ).toStrictEqual({
          rules,
        });
      },
    );

    it.each([
      ["one bound", ["4"]],
      ["three bounds", ["1", "2", "3"]],
      ["text", ["abc", ""]],
      ["a space", [" ", "4"]],
      ["a padded number", [" 4", ""]],
      ["an exponent with no sign", ["1e3", ""]],
      ["hexadecimal", ["0x10", ""]],
      ["infinity", ["Infinity", ""]],
      ["no number", ["NaN", ""]],
      ["a number too large", ["9".repeat(400), ""]],
      ["an exponent too large", ["", "1e+400"]],
    ])("drops a range of %s alone, keeping the rest", (_name, values) => {
      const kept = { field: "color", operator: "IS", values: ["red"] };
      const query = readQuery(
        {
          filtering: {
            rules: [{ field: "weight", operator: "BETWEEN", values }, kept],
          },
          layout: "rows",
        },
        OPTIONS,
      );

      expect(query.filtering).toStrictEqual({ rules: [kept] });
      expect(query.layout).toBe("rows");
    });

    it("keeps the name alternatives share, dropping an empty one", () => {
      const rule = { field: "color", operator: "IS", values: ["red"] };
      const kept = { either: "search", ...rule };

      expect(
        readQuery(
          { filtering: { rules: [kept, { either: "", ...rule }] } },
          OPTIONS,
        ).filtering,
      ).toStrictEqual({ rules: [kept] });
    });

    it("keeps a range of plain decimals, either side open", () => {
      const rules = [
        { field: "weight", operator: "BETWEEN", values: ["-4.50", ""] },
        { field: "weight", operator: "BETWEEN", values: ["", "007"] },
      ];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it.each([
      ["two days", ["2026-01-01", "2026-02-28"]],
      ["a day with no end", ["2028-02-29", ""]],
      ["a day with no start", ["", "2026-12-31"]],
      // A new filter starts so, and the link must not lose it.
      ["both ends open", ["", ""]],
    ])("keeps a range of %s", (_name, values) => {
      const rules = [{ field: "weight", operator: "BETWEEN", values }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it("keeps a number's IS", () => {
      const rules = [{ field: "weight", operator: "IS", values: ["5"] }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it.each([
      ["no such day", ["2026-02-30", ""]],
      ["no such leap day", ["", "2026-02-29"]],
      ["a day and a number", ["2026-01-01", "5"]],
      ["a number and a day", ["5", "2026-01-01"]],
      ["a day with a time", ["2026-01-01T00:00", ""]],
      ["a short month", ["2026-1-01", ""]],
    ])("drops a range of %s", (_name, values) => {
      const rules = [{ field: "weight", operator: "BETWEEN", values }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toBeUndefined();
    });

    it.each(["EQ", "NOT_BETWEEN"])(
      "drops a %s rule, which the API is never sent",
      (operator) => {
        const rules = [{ field: "hour", operator, values: ["1", "2"] }];

        expect(
          readQuery({ filtering: { rules } }, OPTIONS).filtering,
        ).toBeUndefined();
      },
    );

    it("drops the filters of a link with no valid rule", () => {
      const query = readQuery(
        { filtering: { rules: [{ field: "weight", start: 1 }] } },
        OPTIONS,
      );

      expect(query.filtering).toBeUndefined();
    });

    it("keeps the latest sort of each slug and of each exclusive set", () => {
      const query = readQuery(
        {
          sorting: {
            levels: [
              { field: "weight", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
              { field: "title", order: "DESCENDING" },
              { field: "count", order: "DESCENDING" },
            ],
          },
        },
        { ...OPTIONS, exclusiveSorts: [["weight", "title"]] },
      );

      expect(query.sorting?.levels).toStrictEqual([
        { field: "title", order: "DESCENDING" },
        { field: "count", order: "DESCENDING" },
      ]);
    });

    it("keeps different sorts that no set holds", () => {
      const levels = [
        { field: "weight", order: "ASCENDING" },
        { field: "title", order: "ASCENDING" },
      ];

      expect(
        readQuery({ sorting: { levels } }, OPTIONS).sorting?.levels,
      ).toStrictEqual(levels);
    });

    it("keeps the first open paths of a link over the budget", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const query = readQuery(
        { open: Object.fromEntries(keys.map((key) => [key, 1])) },
        OPTIONS,
      );
      const kept = Object.keys(query.open ?? {});

      expect(kept.length).toBeLessThan(500);
      expect(kept).toStrictEqual(keys.slice(0, kept.length));
    });
  });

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

    it.each(["GREATER_THAN", "AT_LEAST", "LESS_THAN", "AT_MOST"])(
      "drops a %s rule not holding exactly one finite number",
      (operator) => {
        const kept = { field: "color", operator: "ANY", values: [] };

        for (const values of [
          [],
          [""],
          ["1", "2"],
          ["large"],
          [" 4"],
          ["Infinity"],
          ["1e+400"],
        ]) {
          const rules = [{ field: "size", operator, values }, kept];

          expect(
            readQuery({ filtering: { rules } }, OPTIONS).filtering,
          ).toStrictEqual({
            rules: [kept],
          });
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
        attributes: [
          {
            name: "Color",
            required: { rule: any },
            slug: "color",
            strips: ["filter"],
          },
        ],
      };
      const { required } = findRequired([any], catalog);
      const other: QueryFilterRule = { ...any, operator: "IS", values: ["a"] };

      expect(isRequiredRule(any, catalog)).toBe(true);
      expect(required).toStrictEqual(new Set([any]));
      expect(keepRequired([], [any], required)).toStrictEqual([any]);
      // Its replacement meets the filter, so it may go.
      expect(keepRequired([any], [other], new Set([other]))).toStrictEqual([
        any,
      ]);
      expect(
        withRequiredFilters(
          { ...NOTHING_OPEN, filtering: { rules: [any] } },
          catalog,
        ).filtering,
      ).toStrictEqual({ rules: [any] });
    });

    it("does not score alternatives for being alternatives", () => {
      const either = { either: "one", field: "color", values: [] };

      expect(
        hasScoredRule({
          ...NOTHING_OPEN,
          filtering: {
            rules: [
              { ...either, operator: "ANY" },
              { ...either, operator: "ANY" },
            ],
          },
        }),
      ).toBe(false);
    });
  });

  describe(canScore, () => {
    it.each<[QueryOperator, boolean]>([
      ["MATCHES", true],
      ["STARTS_WITH", true],
      ["IS", false],
    ])("says whether text taking %s can be ranked", (operator, scores) => {
      expect(
        canScore([
          {
            continuous: { kind: "text", operators: [operator] },
            name: "Title",
            slug: "title",
            strips: ["filter"],
          },
        ]),
      ).toBe(scores);
    });
  });

  describe(findUnknownSlug, () => {
    const catalog: QueryCatalog = {
      ...EMPTY,
      attributes: [
        { name: "Narrow", slug: "narrow", strips: ["filter"] },
        { name: "Nest", slug: "nest", strips: ["group"] },
        { name: "Shown", slug: "shown", strips: ["select", "sort"] },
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
          {
            continuous: { kind: "text", operators: ["CONTAINS", "MEANS"] },
            name: "Title",
            slug: "title",
            strips: ["filter"],
          },
        ],
      };

      expect(
        findUnknownSlug(scored, {
          ...query,
          filtering: {
            rules: [{ field: "narrow", operator: "IS", values: ["a"] }],
          },
          grouping: { filters: ["nest/a"], levels: ["nest"] },
          selecting: { attributes: ["shown"], metrics: ["mean"] },
          sorting: {
            levels: [
              { field: "shown", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
              { field: "relevance", order: "DESCENDING" },
            ],
          },
        }),
      ).toBeUndefined();
    });

    it("knows a selected attribute no strip offers, which names a pick", () => {
      const named: QueryCatalog = {
        ...catalog,
        attributes: [{ name: "Mars", slug: "mars", strips: [] }],
      };
      const selecting = { attributes: ["mars"] };

      expect(findUnknownSlug(named, { ...query, selecting })).toBeUndefined();
    });

    it.each([
      ["no text attribute", []],
      [
        "no scored operator",
        [
          {
            continuous: {
              kind: "text" as const,
              operators: ["IS" as const],
            },
            name: "Title",
            slug: "title",
            strips: ["filter" as const],
          },
        ],
      ],
    ])("does not know relevance with %s", (_what, added) => {
      expect(
        findUnknownSlug(
          { ...catalog, attributes: [...catalog.attributes, ...added] },
          {
            ...query,
            sorting: {
              levels: [{ field: "relevance", order: "DESCENDING" }],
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
      ["a level", { grouping: { levels: ["narrow"] } }, "group", "narrow"],
      ["a selection", { selecting: { attributes: ["nest"] } }, "field", "nest"],
      [
        "a sort",
        { sorting: { levels: [{ field: "gone", order: "ASCENDING" }] } },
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

  describe(fitOpen, () => {
    it("keeps the first paths that fit, counting any page", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const { open = {} } = fitOpen({
        ...NOTHING_OPEN,
        open: Object.fromEntries(keys.map((key) => [key, 1])),
      });
      const kept = Object.keys(open);
      const paged = Object.fromEntries(kept.map((key) => [key, 999_999]));

      expect(kept).toStrictEqual(keys.slice(0, kept.length));
      expect(kept.length).toBeGreaterThan(100);
      expect(
        new URLSearchParams({ open: JSON.stringify(paged) }).toString().length,
      ).toBeLessThanOrEqual(6000);
    });

    it("leaves a query that fits as it was", () => {
      const state = { ...NOTHING_OPEN, open: { "a/1": 2 } };

      expect(fitOpen(state)).toBe(state);
      expect(fitOpen(NOTHING_OPEN)).toBe(NOTHING_OPEN);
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
        levels: [{ field: "count", order: "DESCENDING" as const }],
      },
    };
    const value = { display: [], layout: "grid", viewing: { view: "v" } };
    const cleared = { ...value, sorting: { levels: [] } };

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
          levels: [{ field: "weight", order: "ASCENDING" as const }],
        },
      };

      expect(toChosen(chosen, value, defaults)).toStrictEqual(chosen);
    });

    it("writes the removal of a view's sort, which its absence would restore", () => {
      const next = { ...value, selecting: defaults.selecting };

      expect(toChosen(next, value, defaults)).toStrictEqual(cleared);
      expect(toChosen(cleared, cleared, defaults).sorting).toStrictEqual({
        levels: [],
      });
    });

    it("lets a view's sort return once a relevance sort is cleared", () => {
      const ranked = {
        ...value,
        sorting: {
          levels: [{ field: "relevance", order: "DESCENDING" as const }],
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

  describe(withRequiredFilters, () => {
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
    const catalog: AttributeCatalog = {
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
      expect(isRequiredRule(rule, catalog)).toBe(true);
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
          grouping: { levels: ["look", "weight-by-ten", "color"] },
          sorting: {
            levels: [
              { field: "look", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
            ],
          },
        }),
      ).toBeUndefined();
    });

    it.each([
      ["group", { grouping: { levels: ["label"] } }, "label"],
      [
        "field",
        {
          sorting: { levels: [{ field: "kind", order: "ASCENDING" as const }] },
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
    const catalog: AttributeCatalog = {
      attributes: [
        {
          groupingSteps: [
            {
              buckets: [{ name: "0–9", slug: "0" }],
              name: "By ten",
              slug: "size-by-ten",
            },
            { name: "Plain", slug: "size-plain" },
          ],
          isDisabled: false,
          isFilterable: true,
          isFilteringRequired: false,
          name: "Size",
          note: "",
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
