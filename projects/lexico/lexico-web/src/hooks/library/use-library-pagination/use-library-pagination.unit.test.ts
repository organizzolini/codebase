import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLibraryPagination } from "./use-library-pagination";

const { isPastEnd, pageNumbers, pastEndMessage } = renderHook(() =>
  useLibraryPagination(),
).result.current;

describe(useLibraryPagination, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryPagination());

    expect(result.current).toStrictEqual({
      isPastEnd: expect.any(Function) as unknown,
      pageNumbers: expect.any(Function) as unknown,
      pastEndMessage: expect.any(Function) as unknown,
    });
  });

  describe(isPastEnd, () => {
    it("is true past the last page of a library that has authors", () => {
      expect(isPastEnd(4, 30, 3)).toBe(true);
      expect(isPastEnd(3, 30, 3)).toBe(false);
    });

    it("is false for an empty library", () => {
      expect(isPastEnd(2, 0, 0)).toBe(false);
    });
  });

  describe(pageNumbers, () => {
    it("offers the first, the last, and the pages around the current one", () => {
      expect(pageNumbers(5, 9)).toStrictEqual([1, "gap", 4, 5, 6, "gap", 9]);
    });

    it("has no gap when every page is near", () => {
      expect(pageNumbers(2, 3)).toStrictEqual([1, 2, 3]);
    });
  });

  describe(pastEndMessage, () => {
    it("says how many pages there are", () => {
      expect(pastEndMessage(9, 1)).toBe(
        "Page 9 does not exist; the library has 1 page.",
      );
      expect(pastEndMessage(9, 3)).toBe(
        "Page 9 does not exist; the library has 3 pages.",
      );
    });
  });
});
