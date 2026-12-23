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
  return queryInputSchema.safeParse(query).success;
}

/** Kebab slugs named by their position, one for each of the given count. */
function slugs(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `level-${index}`);
}

describe("queryInputSchema", () => {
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
          sorting: { levels: [{ direction: "descending", slug: "weight" }] },
          viewing: { view: "heaviest-first" },
        }),
      ).toBe(true);
    });

    it.each(["ascending", "descending"])(
      "accepts the sort direction %s",
      (direction) => {
        expect.hasAssertions();

        expect(
          parses({
            pagination,
            sorting: { levels: [{ direction, slug: "weight" }] },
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
        queryInputSchema.safeParse({ pagination: { page: 1, size: 1 } })
          .success,
      ).toBe(true);
      expect(
        queryInputSchema.safeParse({ pagination: { page: 1, size: 100 } })
          .success,
      ).toBe(true);
    });

    it("rejects a size below 1 or above 100", () => {
      expect.hasAssertions();

      expect(
        queryInputSchema.safeParse({ pagination: { page: 1, size: 0 } })
          .success,
      ).toBe(false);
      expect(
        queryInputSchema.safeParse({ pagination: { page: 1, size: 101 } })
          .success,
      ).toBe(false);
    });

    it("rejects a page below 1", () => {
      expect.hasAssertions();

      expect(
        queryInputSchema.safeParse({ pagination: { page: 0, size: 10 } })
          .success,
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

      const { error } = queryInputSchema.safeParse({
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
            levels: slugs(SORTING_MAXIMUM_LEVELS).map((slug) => ({
              direction: "ascending",
              slug,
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
            levels: slugs(SORTING_MAXIMUM_LEVELS + 1).map((slug) => ({
              direction: "ascending",
              slug,
            })),
          },
        }),
      ).toBe(false);
    });

    it("rejects a direction other than ascending or descending", () => {
      expect.hasAssertions();

      expect(
        parses({
          pagination,
          sorting: { levels: [{ direction: "up", slug: "weight" }] },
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
});
