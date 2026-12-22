import { describe, expect, it } from "vitest";

import { BitmapIdentifierError } from "./bitmap-query.constants";
import {
  compileLevel,
  compileLookup,
  compileMembers,
  firstUnknownSlug,
} from "./bitmap-query.utilities";

import type { BitmapQuery, BitmapTables, Page } from "./bitmap-query.types";

const TABLES: BitmapTables = {
  filters: {
    bitmap: "numbers",
    count: "count",
    group: "group_id",
    slug: "slug",
    table: "filters",
  },
  groups: { id: "id", slug: "slug", table: "groups" },
  members: { key: "value", table: "numbers" },
};

const PAGE: Page = { limit: 10, offset: 20 };
const INJECTION = "'; drop table x; --";
const QUERY: BitmapQuery = { levels: ["parity"], sort: {} };
const RESTRICTED: BitmapQuery = {
  ...QUERY,
  filter: { filter: { group: "parity", slug: "even" } },
};

describe("the bitmap query compiler", () => {
  describe(compileLevel, () => {
    it("counts from the stored count when nothing restricts the level", () => {
      const { text } = compileLevel(TABLES, QUERY, { page: PAGE, path: [] });

      expect(text).toContain('f."count"');
      expect(text).not.toContain("rb_and_cardinality");
    });

    it("counts by intersection when a filter or a path restricts the level", () => {
      const { text } = compileLevel(
        TABLES,
        { ...QUERY, filter: { filter: { group: "size", slug: "small" } } },
        { page: PAGE, path: [] },
      );

      expect(text).toContain("rb_and_cardinality");
    });

    it("keeps only the filters whose heading column is true when the tables name one", () => {
      const withHeading: BitmapTables = {
        ...TABLES,
        filters: { ...TABLES.filters, heading: "is_heading" },
      };

      expect(
        compileLevel(withHeading, QUERY, { page: PAGE, path: [] }).text,
      ).toContain('and f."is_heading"');
      expect(
        compileLevel(TABLES, QUERY, { page: PAGE, path: [] }).text,
      ).not.toContain("is_heading");
    });

    it("throws for a heading column that is not a plain identifier", () => {
      expect(() =>
        compileLevel(
          { ...TABLES, filters: { ...TABLES.filters, heading: INJECTION } },
          QUERY,
          { page: PAGE, path: [] },
        ),
      ).toThrow(BitmapIdentifierError);
    });

    it("keeps only the chosen headings of the level's group", () => {
      const { parameters, text } = compileLevel(
        TABLES,
        { ...QUERY, chosenHeadings: [{ group: "parity", slug: "even" }] },
        { page: PAGE, path: [] },
      );

      expect(text).toContain('and f."slug" = any($2::text[])');
      expect(parameters[1]).toStrictEqual(["even"]);
    });

    it("keeps only the opened level's headings when both levels name some", () => {
      const { parameters, text } = compileLevel(
        TABLES,
        {
          ...QUERY,
          chosenHeadings: [
            { group: "parity", slug: "even" },
            { group: "size", slug: "small" },
          ],
          levels: ["parity", "size"],
        },
        { page: PAGE, path: [{ group: "parity", slug: "even" }] },
      );

      expect(text.match(/= any\(/g)).toHaveLength(1);
      expect(parameters).toContainEqual(["small"]);
      expect(parameters).not.toContainEqual(["even"]);
    });

    it.each([
      ["no headings", []],
      ["headings of another group", [{ group: "size", slug: "small" }]],
    ])("compiles %s as though none were named", (_name, headings) => {
      const position = { page: PAGE, path: [] };

      expect(
        compileLevel(TABLES, { ...QUERY, chosenHeadings: headings }, position),
      ).toStrictEqual(compileLevel(TABLES, QUERY, position));
    });

    it("binds every slug and page number, even an injected one", () => {
      const { parameters, text } = compileLevel(
        TABLES,
        { levels: [INJECTION, INJECTION], sort: {} },
        { page: PAGE, path: [{ group: INJECTION, slug: INJECTION }] },
      );

      expect(text).not.toContain("drop table");
      expect(text).toMatch(/\$1/);
      expect(parameters).toContain(INJECTION);
      expect(parameters).toContain(PAGE.limit);
      expect(parameters).toContain(PAGE.offset);
    });

    it("orders by the first non-null of the query's order columns when the sort names no column or direction", () => {
      const { text } = compileLevel(
        TABLES,
        { ...QUERY, order: ["value", "start"] },
        { page: PAGE, path: [] },
      );

      expect(text).toContain('coalesce(f."value", f."start") as sort_value');
      expect(text).toContain("order by sort_value asc nulls last, slug");
    });

    it("orders by count, not by the order columns, when the sort names a direction", () => {
      const { text } = compileLevel(
        TABLES,
        { ...QUERY, order: ["value"], sort: { descending: true } },
        { page: PAGE, path: [] },
      );

      expect(text).toContain("null as sort_value");
      expect(text).toContain("order by heading_count desc nulls last, slug");
    });

    it("orders by a filters column when the sort names one", () => {
      const { text } = compileLevel(
        TABLES,
        { ...QUERY, sort: { column: "slug", descending: true } },
        { page: PAGE, path: [] },
      );

      expect(text).toContain('f."slug"');
      expect(text).toContain("desc");
    });

    it.each([
      ["a table", { ...TABLES, filters: { ...TABLES.filters, table: "a b" } }],
      ["a column", { ...TABLES, members: { ...TABLES.members, key: 'v"' } }],
      [
        "an uppercase name",
        { ...TABLES, groups: { ...TABLES.groups, id: "Id" } },
      ],
    ])("throws for %s that is not a plain identifier", (_name, tables) => {
      expect(() =>
        compileLevel(tables, QUERY, { page: PAGE, path: [] }),
      ).toThrow(BitmapIdentifierError);
    });

    it("binds each measure's name and aggregates inside the level statement", () => {
      const { parameters, text } = compileLevel(
        TABLES,
        {
          ...QUERY,
          measures: [
            { aggregate: "count", name: "total" },
            { aggregate: "max", column: "size", name: "max_size" },
          ],
        },
        { page: PAGE, path: [] },
      );

      expect(text).toContain('max(m."size")');
      expect(text).toContain("count(*)");
      expect(text).toContain("rb_iterate(final.bitmap) as member");
      expect(text).not.toContain("rb_contains");
      expect(parameters).toStrictEqual(
        expect.arrayContaining(["total", "max_size"]),
      );
    });

    it("adds no lateral join when no measure is asked", () => {
      const { text } = compileLevel(TABLES, QUERY, { page: PAGE, path: [] });

      expect(text).not.toContain("lateral");
    });

    it("orders the outer select of the headings", () => {
      const { text } = compileLevel(TABLES, QUERY, { page: PAGE, path: [] });

      expect(text).toMatch(/order by paged\.heading_count asc/);
    });

    it("throws a RangeError for a page number that is not a non-negative integer", () => {
      expect(() =>
        compileLevel(TABLES, QUERY, {
          page: { limit: -1, offset: 0 },
          path: [],
        }),
      ).toThrow(RangeError);
    });

    it("throws for a sort column that is not a plain identifier", () => {
      expect(() =>
        compileLevel(
          TABLES,
          { ...QUERY, sort: { column: INJECTION } },
          { page: PAGE, path: [] },
        ),
      ).toThrow(BitmapIdentifierError);
    });
  });

  describe(compileMembers, () => {
    it.each([
      { filter: { or: [] }, text: "rb_build" },
      { filter: { range: { column: "size", start: 3 } }, text: ">=" },
      { filter: { range: { column: "size" } }, text: "rb_build_agg" },
    ])(
      "compiles the unbounded or one-sided filter $filter",
      ({ filter, text }) => {
        expect(
          compileMembers(
            TABLES,
            { filter, levels: [], sort: {} },
            { page: PAGE, path: [] },
          ).text,
        ).toContain(text);
      },
    );

    it("compiles every node of the tree into one bitmap expression", () => {
      const { parameters, text } = compileMembers(
        TABLES,
        {
          filter: {
            or: [
              { and: [{ filter: { group: "parity", slug: "even" } }] },
              { not: { range: { column: "size", end: 9, start: 3 } } },
            ],
          },
          levels: [],
          sort: {},
        },
        { page: PAGE, path: [] },
      );

      expect(text).toMatch(/rb_and\(|rb_or\(|rb_andnot\(/);
      expect(text).toContain("rb_build_agg");
      expect(parameters).toStrictEqual(
        expect.arrayContaining(["parity", "even", 3, 9]),
      );
    });

    it("pages a restricted key order with rb_select", () => {
      const { text } = compileMembers(TABLES, RESTRICTED, {
        page: PAGE,
        path: [],
      });

      expect(text).toContain("rb_select");
      expect(text).not.toContain("rb_contains");
    });

    it("scans the members table directly when nothing restricts them", () => {
      const { text } = compileMembers(TABLES, QUERY, { page: PAGE, path: [] });

      expect(text).toContain('count(*) from "numbers"');
      expect(text).not.toContain("rb_");
    });

    it("builds every member once for any number of NOTs", () => {
      const not = { not: { filter: { group: "parity", slug: "even" } } };
      const { text } = compileMembers(
        TABLES,
        { ...QUERY, filter: { or: [not, not, { and: [] }] } },
        { page: PAGE, path: [] },
      );

      expect(text.match(/rb_build_agg/g)).toHaveLength(1);
      expect(text.match(/everyone as/g)).toHaveLength(1);
    });

    it("orders the outer select, not only the page", () => {
      const { text } = compileMembers(TABLES, RESTRICTED, {
        page: PAGE,
        path: [],
        sort: { descending: true },
      });

      expect(text).toMatch(/order by paged\.sort_value desc/);
    });

    it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
      "throws a RangeError for a page number of %s",
      (value) => {
        expect(() =>
          compileMembers(TABLES, QUERY, {
            page: { limit: value, offset: 0 },
            path: [],
          }),
        ).toThrow(RangeError);
        expect(() =>
          compileMembers(TABLES, QUERY, {
            page: { limit: 1, offset: value },
            path: [],
          }),
        ).toThrow(RangeError);
      },
    );

    it.each([Number.NaN, Number.POSITIVE_INFINITY])(
      "throws a RangeError for a range bound of %s",
      (bound) => {
        expect(() =>
          compileMembers(
            TABLES,
            { ...QUERY, filter: { range: { column: "size", end: bound } } },
            { page: PAGE, path: [] },
          ),
        ).toThrow(RangeError);
      },
    );

    it("scans the column in order, keeping what the bitmap contains, in field order", () => {
      const { text } = compileMembers(TABLES, RESTRICTED, {
        page: PAGE,
        path: [],
        sort: { column: "size" },
      });

      expect(text).toContain("rb_contains");
      expect(text).toContain('"size"');
    });

    it("throws for a range column that is not a plain identifier", () => {
      expect(() =>
        compileMembers(
          TABLES,
          { ...QUERY, filter: { range: { column: INJECTION, start: 1 } } },
          { page: PAGE, path: [] },
        ),
      ).toThrow(BitmapIdentifierError);
    });
  });

  describe(compileLookup, () => {
    it("looks up every level, tree filter and path filter in one statement", () => {
      const { parameters } = compileLookup(
        TABLES,
        {
          filter: { not: { filter: { group: "size", slug: "small" } } },
          levels: ["parity"],
          sort: {},
        },
        [{ group: "parity", slug: "even" }],
      );

      expect(parameters).toStrictEqual([
        ["parity"],
        ["size", "parity"],
        ["small", "even"],
      ]);
    });
  });

  describe(firstUnknownSlug, () => {
    const rows = [
      { group_slug: "parity", kind: "group", slug: null },
      { group_slug: "parity", kind: "filter", slug: "even" },
    ] as const;

    it("is undefined when every slug is held", () => {
      expect(
        firstUnknownSlug(QUERY, [{ group: "parity", slug: "even" }], rows),
      ).toBeUndefined();
    });

    it("names a missing group before a missing filter", () => {
      expect(
        firstUnknownSlug(
          { levels: ["span"], sort: {} },
          [{ group: "parity", slug: "odd" }],
          rows,
        ),
      ).toBe("span");
    });

    it("names a missing heading", () => {
      expect(
        firstUnknownSlug(
          { ...QUERY, chosenHeadings: [{ group: "parity", slug: "odd" }] },
          [],
          rows,
        ),
      ).toBe("parity/odd");
    });

    it("names a missing filter by its group and slug", () => {
      expect(
        firstUnknownSlug(
          {
            filter: { not: { filter: { group: "parity", slug: "odd" } } },
            levels: [],
            sort: {},
          },
          [],
          rows,
        ),
      ).toBe("parity/odd");
    });
  });
});
