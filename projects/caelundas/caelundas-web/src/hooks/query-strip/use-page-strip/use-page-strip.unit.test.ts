import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePageStrip } from "./use-page-strip";

describe(usePageStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePageStrip());

    expect(result.current).toStrictEqual({
      getPageRange: expect.any(Function) as unknown,
      getShownRange: expect.any(Function) as unknown,
    });
  });

  describe("getPageRange", () => {
    const { getPageRange } = renderHook(() => usePageStrip()).result.current;

    it("names the rows a page covers", () => {
      expect(getPageRange(1, 25, 90)).toBe("1–25");
      expect(getPageRange(2, 25, 90)).toBe("26–50");
    });

    it("ends the last page where the list does", () => {
      expect(getPageRange(4, 25, 90)).toBe("76–90");
    });

    it("never ends before it starts, for an empty list", () => {
      expect(getPageRange(1, 25, 0)).toBe("1–1");
    });
  });

  describe("getShownRange", () => {
    const { getShownRange } = renderHook(() => usePageStrip()).result.current;

    it("says the first row, the last and how many there are", () => {
      expect(getShownRange({ count: 4, number: 2, size: 25, total: 90 })).toBe(
        "26 to 50 of 90",
      );
      expect(getShownRange({ count: 4, number: 4, size: 25, total: 90 })).toBe(
        "76 to 90 of 90",
      );
    });

    it("starts at 0 for an empty list", () => {
      expect(getShownRange({ count: 1, number: 1, size: 25, total: 0 })).toBe(
        "0 to 0 of 0",
      );
    });
  });
});
