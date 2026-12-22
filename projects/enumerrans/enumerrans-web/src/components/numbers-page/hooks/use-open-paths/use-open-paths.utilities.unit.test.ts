import { describe, expect, it } from "vitest";

import { fitOpen, withHeadingPagination } from "./use-open-paths.utilities";

import type { QueryState } from "@codebase/presentation";

const STATE: QueryState = { display: [], layout: "list" };

describe("use-open-paths utilities", () => {
  describe(fitOpen, () => {
    it("keeps the first paths that fit, counting any page", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const { open = {} } = fitOpen({
        ...STATE,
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
      const state = { ...STATE, open: { "a/1": 2 } };

      expect(fitOpen(state)).toBe(state);
      expect(fitOpen(STATE)).toBe(STATE);
    });
  });

  describe(withHeadingPagination, () => {
    it("turns only the heading's page while the size stays", () => {
      const next = withHeadingPagination(
        { ...STATE, open: { "a/x": 1 } },
        ["a/x"],
        { page: 3, size: 50 },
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
        { page: 1, size: 25 },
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
        { page: 1, size: 25 },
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

    it("rounds a first row down into a larger page", () => {
      const next = withHeadingPagination(
        { ...STATE, pagination: { page: 4, size: 25 } },
        ["a/x"],
        { page: 1, size: 100 },
      );

      expect(next.pagination).toStrictEqual({ page: 1, size: 100 });
    });
  });
});
