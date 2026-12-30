import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartState } from "./use-chart-state";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";

const { cycleMetricSort, findMetricSortDirection, isMetricSort } = renderHook(
  () => useChartState(),
).result.current;

const ASCENDING: SortingFacetInput = { field: "events", order: "ASCENDING" };

describe(useChartState, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartState());

    expect(result.current).toStrictEqual({
      cycleMetricSort: expect.anything(),
      findMetricSortDirection: expect.anything(),
      isMetricSort: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useChartState());
    const first = result.current;

    rerender();

    expect(result.current.cycleMetricSort).toBe(first.cycleMetricSort);
    expect(result.current.findMetricSortDirection).toBe(
      first.findMetricSortDirection,
    );
    expect(result.current.isMetricSort).toBe(first.isMetricSort);
  });

  describe(isMetricSort, () => {
    it("tells a sort by the metric from one by another", () => {
      expect(isMetricSort(ASCENDING, "events")).toBe(true);
      expect(isMetricSort(ASCENDING, "spans")).toBe(false);
    });
  });

  describe(findMetricSortDirection, () => {
    it("finds the direction of the metric's sort", () => {
      expect(findMetricSortDirection([ASCENDING], "events")).toBe("ASCENDING");
      expect(findMetricSortDirection([ASCENDING], "spans")).toBeUndefined();
    });
  });

  describe(cycleMetricSort, () => {
    it("appends ascending, then descending, then removes", () => {
      const appended = cycleMetricSort(undefined, "events");
      const descending = cycleMetricSort(appended, "events");

      expect(appended).toStrictEqual([ASCENDING]);
      expect(descending).toStrictEqual([{ ...ASCENDING, order: "DESCENDING" }]);
      expect(cycleMetricSort(descending, "events")).toBeUndefined();
    });
  });
});
