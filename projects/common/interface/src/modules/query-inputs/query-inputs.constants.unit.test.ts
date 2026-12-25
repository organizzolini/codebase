import { describe, expect, it } from "vitest";

import {
  FILTER_MAXIMUM_DEPTH,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  METRICS_MAXIMUM_LENGTH,
  metricsSchema,
  PATH_MAXIMUM_LENGTH,
  queryInputSchema,
  SORTING_MAXIMUM_LEVELS,
} from "./query-inputs.constants";

const pagination = { page: 1, size: 10 };

const schema = queryInputSchema();

const filter = "size-by-10/0-9";

const leaf = {
  condition: { field: "size-by-10", operator: "is", values: ["0-9"] },
};

/** A filter leaf wrapped in NOT nodes, so the leaf sits at the given depth. */
function chain(depth: number): unknown {
  let node: unknown = leaf;
  for (let level = 1; level < depth; level++) node = { not: node };

  return node;
}

/** An AND of one-valued leaves: two nodes each, and one for the AND. */
function flat(leaves: number): unknown {
  return { and: Array.from({ length: leaves }, () => leaf) };
}

/** Whether a query with only the given filtering root parses. */
function parseFiltering(root: unknown): boolean {
  return parses({ filtering: { root }, pagination });
}

/** Whether a query with only the given strip set parses. */
function parses(query: unknown): boolean {
  return schema.safeParse(query).success;
}

/** Kebab slugs named by their position, one for each of the given count. */
function slugs(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `level-${index}`);
}

describe("query input schema", () => {
  describe("valid inputs", () => {
    it("accepts a query that sets every strip", () => {
      expect.hasAssertions();

      expect(
        parses({
          filtering: {
            root: {
              and: [
                leaf,
                {
                  condition: {
                    field: "weight",
                    operator: "between",
                    values: ["1", "5"],
                  },
                },
                { not: { or: [leaf] } },
              ],
            },
          },
          grouping: { levels: ["size-by-10", "weight-by-kind"] },
          pagination,
          path: ["size-by-10/0-9"],
          selecting: { attributes: ["weight", "color"] },
          sorting: { levels: [{ field: "weight", order: "descending" }] },
          viewing: { view: "heaviest-first" },
        }),
      ).toBe(true);
    });

    it.each(["ascending", "descending"])(
      "accepts the sort order %s",
      (order) => {
        expect.hasAssertions();

        expect(
          parses({
            pagination,
            sorting: { levels: [{ field: "weight", order }] },
          }),
        ).toBe(true);
      },
    );

    it("accepts a valid path within the grouping levels", () => {
      expect.hasAssertions();

      expect(
        parses({
          grouping: { levels: ["size-by-10", "weight-by-kind"] },
          pagination,
          path: [filter, "weight-by-kind/light-kind"],
        }),
      ).toBe(true);
    });

    it("accepts grouping, selecting and viewing on their own", () => {
      expect.hasAssertions();

      expect(
        parses({
          grouping: { levels: ["size-by-10"] },
          pagination,
        }),
      ).toBe(true);
      expect(
        parses({
          pagination,
          selecting: { attributes: ["weight", "color"] },
        }),
      ).toBe(true);
      expect(parses({ pagination, viewing: { view: "heaviest-first" } })).toBe(
        true,
      );
    });
  });

  describe("pagination", () => {
    it("accepts a size from 1 to 100", () => {
      expect.hasAssertions();

      expect(
        schema.safeParse({ pagination: { page: 1, size: 1 } }).success,
      ).toBe(true);
      expect(
        schema.safeParse({ pagination: { page: 1, size: 100 } }).success,
      ).toBe(true);
    });

    it("rejects a size below 1 or above 100", () => {
      expect.hasAssertions();

      expect(
        schema.safeParse({ pagination: { page: 1, size: 0 } }).success,
      ).toBe(false);
      expect(
        schema.safeParse({ pagination: { page: 1, size: 101 } }).success,
      ).toBe(false);
    });

    it("rejects a page below 1", () => {
      expect.hasAssertions();

      expect(
        schema.safeParse({ pagination: { page: 0, size: 10 } }).success,
      ).toBe(false);
    });
  });

  describe("filtering", () => {
    it("accepts a tree exactly eight deep", () => {
      expect.hasAssertions();

      expect(parseFiltering(chain(FILTER_MAXIMUM_DEPTH))).toBe(true);
    });

    it("rejects a tree nine deep", () => {
      expect.hasAssertions();

      expect(parseFiltering(chain(FILTER_MAXIMUM_DEPTH + 1))).toBe(false);
    });

    it("rejects a 10,000-deep tree with a validation error, not a stack overflow", () => {
      expect.hasAssertions();

      expect(parseFiltering(chain(10_000))).toBe(false);
    });

    it("rejects an empty and", () => {
      expect.hasAssertions();

      expect(parseFiltering({ and: [] })).toBe(false);
    });

    it("rejects an empty or", () => {
      expect.hasAssertions();

      expect(parseFiltering({ or: [] })).toBe(false);
    });

    it("rejects a node that sets no key", () => {
      expect.hasAssertions();

      expect(parseFiltering({})).toBe(false);
    });

    it("rejects a node that sets two keys", () => {
      expect.hasAssertions();

      expect(
        parseFiltering({
          and: [leaf],
          ...leaf,
        }),
      ).toBe(false);
    });

    it.each([
      ["filter", { filter }],
      ["range", { range: { field: "weight", start: 1 } }],
    ])("rejects the old %s leaf", (_key, node) => {
      expect.hasAssertions();

      expect(parseFiltering(node)).toBe(false);
    });

    it("accepts a tree of the most nodes", () => {
      expect.hasAssertions();

      // 31 leaves, their 31 values, the AND and the NOT make 64.
      expect(
        parseFiltering({ not: flat((FILTER_MAXIMUM_NODES - 2) / 2) }),
      ).toBe(true);
    });

    it("rejects a tree one node past the most", () => {
      expect.hasAssertions();

      expect(
        parseFiltering({ not: { not: flat((FILTER_MAXIMUM_NODES - 2) / 2) } }),
      ).toBe(false);
    });
  });

  describe("grouping levels", () => {
    it("accepts the most levels", () => {
      expect.hasAssertions();

      expect(
        parses({
          grouping: { levels: slugs(GROUPING_MAXIMUM_LEVELS) },
          pagination,
        }),
      ).toBe(true);
    });

    it("rejects one level past the most", () => {
      expect.hasAssertions();

      expect(
        parses({
          grouping: { levels: slugs(GROUPING_MAXIMUM_LEVELS + 1) },
          pagination,
        }),
      ).toBe(false);
    });
  });

  describe("grouping filters", () => {
    const parseFilters = (filters: string[]): boolean =>
      parses({ grouping: { filters, levels: ["abundance"] }, pagination });
    const chosen = (count: number): string[] =>
      slugs(count).map((slug) => `abundance/${slug}`);

    it("accepts a filter of one of the levels", () => {
      expect.hasAssertions();

      expect(parseFilters(["abundance/perfect"])).toBe(true);
    });

    it("rejects a filter whose group is not one of the levels", () => {
      expect.hasAssertions();

      const { error } = schema.safeParse({
        grouping: { filters: ["parity/even"], levels: ["abundance"] },
        pagination,
      });

      expect(error?.issues.map(({ message }) => message)).toStrictEqual([
        "A grouping's filters must belong to its levels.",
      ]);
    });

    it("accepts the most filters and rejects one past them", () => {
      expect.hasAssertions();

      expect(parseFilters(chosen(GROUPING_MAXIMUM_FILTERS))).toBe(true);
      expect(parseFilters(chosen(GROUPING_MAXIMUM_FILTERS + 1))).toBe(false);
    });

    it("rejects a malformed filter slug", () => {
      expect.hasAssertions();

      expect(parseFilters(["abundance//perfect"])).toBe(false);
    });
  });

  describe("sorting levels", () => {
    it("accepts the most levels", () => {
      expect.hasAssertions();

      expect(
        parses({
          pagination,
          sorting: {
            levels: slugs(SORTING_MAXIMUM_LEVELS).map((field) => ({
              field,
              order: "ascending",
            })),
          },
        }),
      ).toBe(true);
    });

    it("rejects one level past the most", () => {
      expect.hasAssertions();

      expect(
        parses({
          pagination,
          sorting: {
            levels: slugs(SORTING_MAXIMUM_LEVELS + 1).map((field) => ({
              field,
              order: "ascending",
            })),
          },
        }),
      ).toBe(false);
    });

    it("rejects an order other than ascending or descending", () => {
      expect.hasAssertions();

      expect(
        parses({
          pagination,
          sorting: { levels: [{ field: "weight", order: "up" }] },
        }),
      ).toBe(false);
    });
  });

  describe("metrics", () => {
    it("accepts the most metric slugs", () => {
      expect.hasAssertions();

      expect(
        metricsSchema.safeParse(slugs(METRICS_MAXIMUM_LENGTH)).success,
      ).toBe(true);
    });

    it("rejects one metric past the most, or a slug that is not kebab case", () => {
      expect.hasAssertions();

      expect(
        metricsSchema.safeParse(slugs(METRICS_MAXIMUM_LENGTH + 1)).success,
      ).toBe(false);
      expect(metricsSchema.safeParse(["Not A Slug"]).success).toBe(false);
    });
  });

  describe("path", () => {
    it.each(["abundant", "a//b", "a/b/c"])(
      "rejects the path entry %s, which is not a filter slug",
      (slug) => {
        expect.hasAssertions();

        expect(
          parses({
            grouping: { levels: ["a"] },
            pagination,
            path: [slug],
          }),
        ).toBe(false);
      },
    );

    it("accepts a path as deep as the grouping levels, up to the most", () => {
      expect.hasAssertions();

      const path = Array.from(
        { length: PATH_MAXIMUM_LENGTH },
        (_, index) => `size-by-10/filter-${index}`,
      );

      expect(
        parses({
          grouping: { levels: slugs(PATH_MAXIMUM_LENGTH) },
          pagination,
          path,
        }),
      ).toBe(true);
    });

    it("rejects a path one entry past the most", () => {
      expect.hasAssertions();

      const path = Array.from(
        { length: PATH_MAXIMUM_LENGTH + 1 },
        (_, index) => `size-by-10/filter-${index}`,
      );

      expect(
        parses({
          grouping: { levels: slugs(PATH_MAXIMUM_LENGTH) },
          pagination,
          path,
        }),
      ).toBe(false);
    });

    it("rejects a path deeper than the grouping levels", () => {
      expect.hasAssertions();

      expect(
        parses({
          grouping: { levels: ["size-by-10"] },
          pagination,
          path: [filter, "size-by-10/filter-1"],
        }),
      ).toBe(false);
    });

    it("rejects a path with no grouping", () => {
      expect.hasAssertions();

      expect(parses({ pagination, path: [filter] })).toBe(false);
    });

    it("accepts an empty path with no grouping", () => {
      expect.hasAssertions();

      expect(parses({ pagination, path: [] })).toBe(true);
    });
  });

  describe("limits of its own", () => {
    const grouped = (levels: number, path = 0): unknown => ({
      grouping: { levels: slugs(levels) },
      pagination,
      path: slugs(path).map((slug) => `size-by-10/${slug}`),
    });
    const paged = (size: number): unknown => ({
      pagination: { page: 1, size },
    });

    it("refuses 9 levels and 101 rows by default", () => {
      expect.hasAssertions();

      expect(parses(grouped(9))).toBe(false);
      expect(parses(paged(101))).toBe(false);
    });

    it("accepts 16 levels, a path as deep and pages of 1,000 when given", () => {
      expect.hasAssertions();

      const raised = queryInputSchema({ groupingLevels: 16, pageSize: 1000 });

      expect(raised.safeParse(grouped(16, 16)).success).toBe(true);
      expect(raised.safeParse(grouped(17)).success).toBe(false);
      expect(raised.safeParse(paged(1000)).success).toBe(true);
      expect(raised.safeParse(paged(1001)).success).toBe(false);
    });

    it("keeps a given path limit below the grouping levels", () => {
      expect.hasAssertions();

      const raised = queryInputSchema({ groupingLevels: 16, pathLength: 2 });

      expect(raised.safeParse(grouped(16, 2)).success).toBe(true);
      expect(raised.safeParse(grouped(16, 3)).success).toBe(false);
    });

    it("takes its own counts of headings, sort levels and attributes", () => {
      expect.hasAssertions();

      const narrow = queryInputSchema({
        groupingFilters: 1,
        selectingAttributes: 1,
        sortingLevels: 1,
      });
      const levels = ["weight", "color"].map((field) => ({
        field,
        order: "ascending",
      }));

      expect(
        [
          {
            grouping: { filters: ["a/b", "a/c"], levels: ["a"] },
            pagination,
          },
          { pagination, selecting: { attributes: ["weight", "color"] } },
          { pagination, sorting: { levels } },
        ].map((query) => narrow.safeParse(query).success),
      ).toStrictEqual([false, false, false]);
    });
  });
});
