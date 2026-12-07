import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fixtureMeander } from "../../../../../testing/meanders-api";

import { usePagingState } from "./use-paging-state";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";

const { resolvePaging } = renderHook(() => usePagingState()).result.current;

/** A page of the fixture meanders at the given places. */
function pageOf(indexes: number[], totalCount: number): MeandersPage {
  return {
    edges: indexes.map((index) => ({
      cursor: `c${String(index)}`,
      node: fixtureMeander(index),
    })),
    pageInfo: { endCursor: null, hasNextPage: false },
    totalCount,
  };
}

describe(usePagingState, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePagingState());

    expect(result.current).toStrictEqual({
      resolvePaging: expect.any(Function) as unknown,
    });
  });

  describe(resolvePaging, () => {
    it("reads the meanders of the pages showing and counts the pages", () => {
      const first = pageOf([0, 1], 5);
      const state = {
        first,
        pages: { 2: pageOf([2, 3], 5) },
        range: { first: 1, last: 2 },
      };
      const paging = resolvePaging(first, state, 2);

      expect(paging.meanders).toHaveLength(4);
      expect(paging.pageCount).toBe(3);
      expect(paging.isLoading).toBe(false);
    });

    it("is loading while a page of the window waits", () => {
      const first = pageOf([0], 4);
      const paging = resolvePaging(
        first,
        { first, pages: {}, range: { first: 1, last: 2 } },
        2,
      );

      expect(paging.isLoading).toBe(true);
    });

    it("starts over from the first page when the first page changed", () => {
      const first = pageOf([0], 4);
      const paging = resolvePaging(
        first,
        {
          first: pageOf([9], 4),
          pages: { 2: pageOf([8], 4) },
          range: { first: 1, last: 2 },
        },
        2,
      );

      expect(paging.range).toStrictEqual({ first: 1, last: 1 });
      expect(paging.pages).toStrictEqual({});
    });
  });
});
