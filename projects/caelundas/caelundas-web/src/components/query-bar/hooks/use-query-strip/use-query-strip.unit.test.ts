import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryStrip } from "./use-query-strip";

import type { StripFold } from "../../components/query-strip/query-strip.types";

const { formatFoldCount, isStripAttached, toFoldedStrip } = renderHook(() =>
  useQueryStrip(),
).result.current;

describe(useQueryStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryStrip());

    expect(result.current).toStrictEqual({
      formatFoldCount: expect.any(Function),
      isStripAttached: expect.any(Function),
      toFoldedStrip: expect.any(Function),
    });
  });

  describe("formatFoldCount", () => {
    it("is singular for one facet", () => {
      expect(formatFoldCount(1)).toBe("1 Facet");
      expect(formatFoldCount(0)).toBe("0 Facets");
      expect(formatFoldCount(4)).toBe("4 Facets");
    });
  });

  describe("toFoldedStrip", () => {
    const fold: StripFold = {
      isFolded: true,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };

    it("keeps a folded strip that has a facet to fold", () => {
      expect(toFoldedStrip(fold, 2)).toBe(fold);
    });

    it("leaves a strip with no facets, an unfolded one, or none, plain", () => {
      expect(toFoldedStrip(fold, 0)).toBeUndefined();
      expect(toFoldedStrip({ ...fold, isFolded: false }, 2)).toBeUndefined();
      expect(toFoldedStrip(undefined, 2)).toBeUndefined();
    });
  });

  describe("isStripAttached", () => {
    const FOLD: StripFold = {
      isFolded: true,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };

    it("is attached to a fold button or facets", () => {
      expect(isStripAttached(FOLD, false)).toBe(true);
      expect(isStripAttached(undefined, true)).toBe(true);
    });

    it("is plain with neither", () => {
      expect(isStripAttached(undefined, false)).toBe(false);
    });
  });
});
