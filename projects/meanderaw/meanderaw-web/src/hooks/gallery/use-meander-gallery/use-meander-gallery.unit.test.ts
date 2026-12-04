import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMeanderGallery } from "./use-meander-gallery";

const { getColumnCount, listActiveKeys } = renderHook(() => useMeanderGallery())
  .result.current;

describe(useMeanderGallery, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeanderGallery());

    expect(result.current).toStrictEqual({
      getColumnCount: expect.any(Function) as unknown,
      listActiveKeys: expect.any(Function) as unknown,
    });
  });

  describe(getColumnCount, () => {
    it("is one column in the list", () => {
      expect(getColumnCount(5000, "list")).toBe(1);
    });

    it("fits as many cards as the width holds, and at least one", () => {
      expect(getColumnCount(10, "grid")).toBe(1);
      expect(getColumnCount(5000, "grid")).toBeGreaterThan(2);
    });
  });

  it("lists the grouping levels, the sort and every rule of the filter, nested ones too, each once", () => {
    expect(
      listActiveKeys({
        filter: {
          combinator: "or",
          rules: [
            { field: "isChain", operator: "is", value: true },
            {
              combinator: "and",
              rules: [
                { field: "junctionCount", operator: "gte", value: 3 },
                { field: "isChain", operator: "is", value: true },
              ],
            },
          ],
        },
        grouping: ["junctionCount", "rows"],
        sorts: [{ direction: "asc", field: "strokeCount" }],
      }).toSorted(),
    ).toStrictEqual(["isChain", "junctionCount", "rows", "strokeCount"]);
  });

  it("lists nothing for a page with no grouping, sort or filter", () => {
    expect(
      listActiveKeys({ filter: undefined, grouping: [], sorts: [] }),
    ).toStrictEqual([]);
  });
});
