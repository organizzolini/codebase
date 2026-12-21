import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupIndex } from "./use-group-index";

import type { GalleryGroup } from "../../../../../gallery-controls/hooks/use-meanders/use-meanders.types";

const { indexGroups } = renderHook(() => useGroupIndex()).result.current;

/** A group with no groups in it. */
function leaf(fieldKey: string, value: string, count: number): GalleryGroup {
  return { count, field: fieldKey, groups: [], value };
}

describe(useGroupIndex, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupIndex());

    expect(result.current).toStrictEqual({
      indexGroups: expect.any(Function) as unknown,
    });
  });

  describe(indexGroups, () => {
    it("notes each group's count and how many meanders come before it, depth first", () => {
      const extents = indexGroups([
        {
          count: 5,
          field: "rows",
          groups: [leaf("columns", "1", 2), leaf("columns", "2", 3)],
          value: "1",
        },
        {
          count: 4,
          field: "rows",
          groups: [leaf("columns", "1", 4)],
          value: "2",
        },
      ]);

      expect([...extents]).toStrictEqual([
        ["/rows=1", { count: 5, start: 0 }],
        ["/rows=1/columns=1", { count: 2, start: 0 }],
        ["/rows=1/columns=2", { count: 3, start: 2 }],
        ["/rows=2", { count: 4, start: 5 }],
        ["/rows=2/columns=1", { count: 4, start: 5 }],
      ]);
    });
  });
});
