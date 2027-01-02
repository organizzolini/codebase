import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenFacets } from "./use-open-facets";

import type { QueryState } from "../../../../components/query-language/query-language.types";

const { withHeadingPagination } = renderHook(() => useOpenFacets()).result
  .current;

const STATE: QueryState = { display: [], layout: "grid" };

describe("use-open-paths utilities", () => {
  describe(withHeadingPagination, () => {
    it("turns only the heading's page while the size stays", () => {
      const next = withHeadingPagination(
        { ...STATE, open: { "a/x": 1 } },
        ["a/x"],
        {
          defaultPageSize: 50,
          drawn: new Map(),
          pagination: { page: 3, size: 50 },
        },
      );

      expect(next.open).toStrictEqual({ "a/x": 3 });
    });

    it("keeps a heading under the second top page drawn at a new size", () => {
      const next = withHeadingPagination(
        {
          ...STATE,
          open: { "a/x": 2 },
          pagination: { page: 2, size: 50 },
        },
        ["a/x"],
        {
          defaultPageSize: 50,
          drawn: new Map(),
          pagination: { page: 1, size: 25 },
        },
      );

      expect(next.pagination).toStrictEqual({ page: 3, size: 25 });
      expect(next.open).toStrictEqual({ "a/x": 1 });
    });

    it("moves ancestors and others to the page of their first row", () => {
      const next = withHeadingPagination(
        {
          ...STATE,
          open: {
            "a/w": 2,
            "a/x": 3,
            "a/x>b/w": 2,
            "a/x>b/y": 2,
            "a/x>b/y>c/z": 4,
          },
        },
        ["a/x", "b/y"],
        {
          defaultPageSize: 50,
          drawn: new Map(),
          pagination: { page: 1, size: 25 },
        },
      );

      expect(next.pagination).toStrictEqual({ page: 1, size: 25 });
      expect(next.open).toStrictEqual({
        "a/w": 3,
        "a/x": 5,
        "a/x>b/w": 3,
        "a/x>b/y": 1,
        "a/x>b/y>c/z": 1,
      });
    });

    it("moves each ancestor to the page holding the heading on the path", () => {
      const keys = (prefix: string): string[] =>
        Array.from({ length: 50 }, (_, index) => `${prefix}${index}`);
      const next = withHeadingPagination(
        {
          ...STATE,
          open: { a3: 2, a29: 2, "a29>b40": 3 },
          pagination: { page: 2, size: 50 },
        },
        ["a29", "b40"],
        {
          defaultPageSize: 50,
          drawn: new Map([
            ["", keys("a")],
            ["a29", keys("a29>b")],
          ]),
          pagination: { page: 1, size: 25 },
        },
      );

      // Row 79 of the top facet and row 90 under a29, both counted from 0.
      expect(next.pagination).toStrictEqual({ page: 4, size: 25 });
      expect(next.open).toStrictEqual({ a3: 3, a29: 4, "a29>b40": 1 });
    });

    it("rounds a first row down into a larger page", () => {
      const next = withHeadingPagination(
        { ...STATE, pagination: { page: 4, size: 25 } },
        ["a/x"],
        {
          defaultPageSize: 50,
          drawn: new Map(),
          pagination: { page: 1, size: 100 },
        },
      );

      expect(next.pagination).toStrictEqual({ page: 1, size: 100 });
    });
  });
});
