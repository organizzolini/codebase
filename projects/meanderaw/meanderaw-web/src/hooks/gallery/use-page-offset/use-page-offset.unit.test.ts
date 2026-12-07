import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  PAGE_ITEM_HEIGHT,
  PAGES_ABOVE,
} from "../../../components/gallery/gallery-pager/components/page-list/page-list.constants";

import { usePageOffset } from "./use-page-offset";

const { startOffset } = renderHook(() => usePageOffset()).result.current;

describe(usePageOffset, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePageOffset());

    expect(result.current).toStrictEqual({
      startOffset: expect.any(Function) as unknown,
    });
  });

  describe(startOffset, () => {
    it("starts at the top while the first page is near it", () => {
      expect(startOffset(1)).toBe(0);
      expect(startOffset(1 + PAGES_ABOVE)).toBe(0);
    });

    it("starts a little above the first page showing", () => {
      expect(startOffset(PAGES_ABOVE + 4)).toBe(3 * PAGE_ITEM_HEIGHT);
    });
  });
});
