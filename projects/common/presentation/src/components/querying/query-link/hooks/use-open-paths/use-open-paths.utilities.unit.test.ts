import { describe, expect, it } from "vitest";

import {
  fitOpen,
  withHeadingPagination,
  withOpen,
} from "./use-open-paths.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";

const STATE: QueryState = { display: [], layout: "grid" };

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

  describe(withOpen, () => {
    it("opens a heading at its first page", () => {
      expect(withOpen(STATE, ["a/x", "b/y"], true).open).toStrictEqual({
        "a/x>b/y": 1,
      });
    });

    it("closes a heading and what it holds, leaving no empty open", () => {
      const state = { ...STATE, open: { "a/x": 2, "a/x-b": 4, "a/x>b/y": 3 } };

      expect(withOpen(state, ["a/x"], false).open).toStrictEqual({
        "a/x-b": 4,
      });
      expect(withOpen(state, ["a/x-b"], false).open).not.toHaveProperty(
        "a/x-b",
      );
      expect(
        withOpen({ ...STATE, open: { "a/x": 1 } }, ["a/x"], false),
      ).toStrictEqual(STATE);
    });
  });

  describe(withHeadingPagination, () => {
    it("turns only the heading's page while the size stays", () => {
      const next = withHeadingPagination(
        { ...STATE, open: { "a/x": 1 } },
        ["a/x"],
        { drawn: new Map(), pagination: { page: 3, size: 50 } },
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
        { drawn: new Map(), pagination: { page: 1, size: 25 } },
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
        { drawn: new Map(), pagination: { page: 1, size: 25 } },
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
          drawn: new Map([
            ["", keys("a")],
            ["a29", keys("a29>b")],
          ]),
          pagination: { page: 1, size: 25 },
        },
      );

      // Row 79 of the top level and row 90 under a29, both counted from 0.
      expect(next.pagination).toStrictEqual({ page: 4, size: 25 });
      expect(next.open).toStrictEqual({ a3: 3, a29: 4, "a29>b40": 1 });
    });

    it("rounds a first row down into a larger page", () => {
      const next = withHeadingPagination(
        { ...STATE, pagination: { page: 4, size: 25 } },
        ["a/x"],
        { drawn: new Map(), pagination: { page: 1, size: 100 } },
      );

      expect(next.pagination).toStrictEqual({ page: 1, size: 100 });
    });
  });
});
