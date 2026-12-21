import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../../../../testing/meanders-api";

import { useGallerySort } from "./use-gallery-sort";

const { createSortFields, reverseSort, toggleSort } = renderHook(() =>
  useGallerySort(),
).result.current;

const CATALOG = FIXTURE_CHARACTERISTICS;

describe(useGallerySort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGallerySort());

    expect(result.current).toStrictEqual({
      createSortFields: expect.any(Function) as unknown,
      reverseSort: expect.any(Function) as unknown,
      toggleSort: expect.any(Function) as unknown,
    });
  });

  describe(reverseSort, () => {
    it("flips the one sort at a place, leaving the others", () => {
      expect(
        reverseSort(
          [
            { direction: "asc", field: "rows" },
            { direction: "desc", field: "columns" },
          ],
          1,
        ),
      ).toStrictEqual([
        { direction: "asc", field: "rows" },
        { direction: "asc", field: "columns" },
      ]);
      expect(
        reverseSort([{ direction: "asc", field: "rows" }], 0),
      ).toStrictEqual([{ direction: "desc", field: "rows" }]);
    });
  });

  describe(createSortFields, () => {
    it("lists the shape fields, then the catalog", () => {
      expect(
        createSortFields(CATALOG).map(({ category, key }) => [category, key]),
      ).toStrictEqual([
        ["shape", "rows"],
        ["shape", "columns"],
        ["shape", "lattice"],
        ["shape", "repeats"],
        ["shape", "isHardcoded"],
        ["shape", "code"],
        ["submatrix", "isChain"],
        ["path", "junctionCount"],
      ]);
    });
  });

  describe(toggleSort, () => {
    it("adds a field ascending at the end", () => {
      expect(
        toggleSort([{ direction: "desc", field: "rows" }], "columns"),
      ).toStrictEqual([
        { direction: "desc", field: "rows" },
        { direction: "asc", field: "columns" },
      ]);
    });

    it("removes a field already sorted by", () => {
      expect(
        toggleSort([{ direction: "desc", field: "rows" }], "rows"),
      ).toStrictEqual([]);
    });
  });
});
