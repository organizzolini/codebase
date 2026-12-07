import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePagingWindow } from "./use-paging-window";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";

const { fitsWindow, listMissing } = renderHook(() => usePagingWindow()).result
  .current;

describe(usePagingWindow, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePagingWindow());

    expect(result.current).toStrictEqual({
      fitsWindow: expect.any(Function) as unknown,
      listMissing: expect.any(Function) as unknown,
    });
  });

  describe(fitsWindow, () => {
    it("fits pages that exist, in order", () => {
      expect(fitsWindow({ first: 1, last: 3 }, 3)).toBe(true);
      expect(fitsWindow({ first: 0, last: 1 }, 3)).toBe(false);
      expect(fitsWindow({ first: 3, last: 2 }, 3)).toBe(false);
      expect(fitsWindow({ first: 1, last: 4 }, 3)).toBe(false);
    });
  });

  describe(listMissing, () => {
    it("lists the pages from 2 not read yet", () => {
      const page = {} as MeandersPage;

      expect(listMissing({ first: 1, last: 4 }, { 3: page })).toStrictEqual([
        2, 4,
      ]);
    });
  });
});
