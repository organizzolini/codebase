import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryStripBase } from "./use-query-strip-base";

import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";

const { createStripFolds, formatFoldCount, isStripAttached, toFoldedStrip } =
  renderHook(() => useQueryStripBase()).result.current;

describe(useQueryStripBase, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryStripBase());

    expect(result.current).toStrictEqual({
      createStripFolds: expect.any(Function),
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

  describe("createStripFolds", () => {
    it("gives no strip a fold when a change cannot be written", () => {
      expect(
        Object.values(createStripFolds(["select"], undefined)),
      ).toStrictEqual([undefined, undefined, undefined, undefined]);
    });

    it("writes the strips folded after one is folded or unfolded", () => {
      const onChange = vi.fn<(fold: string | undefined) => void>();
      const folds = createStripFolds(["select"], onChange);

      folds.group?.onFold();
      folds.select?.onUnfold();

      expect(folds.select?.isFolded).toBe(true);
      expect(folds.sort?.isFolded).toBe(false);
      expect(onChange).toHaveBeenNthCalledWith(1, "select,group");
      expect(onChange).toHaveBeenNthCalledWith(2, undefined);
    });
  });

  describe("isStripAttached", () => {
    const FOLD: StripFold = {
      isFolded: true,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };

    it("is attached to extras, a fold button or chips", () => {
      expect(isStripAttached("extra", undefined, false)).toBe(true);
      expect(isStripAttached(undefined, FOLD, false)).toBe(true);
      expect(isStripAttached(null, undefined, true)).toBe(true);
    });

    it("is plain with none of them", () => {
      expect(isStripAttached(null, undefined, false)).toBe(false);
      expect(isStripAttached(undefined, undefined, false)).toBe(false);
    });
  });
});
