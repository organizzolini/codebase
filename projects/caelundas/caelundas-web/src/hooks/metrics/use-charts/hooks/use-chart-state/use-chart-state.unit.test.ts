import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartState } from "./use-chart-state";

import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

const {
  cycleMetricSort,
  findChartsNotice,
  findMetricSortDirection,
  isMetricSort,
} = renderHook(() => useChartState()).result.current;

const ASCENDING: QuerySortLevel = {
  metric: "events",
  sortDirection: "ASC",
  sortKey: "METRIC",
};

describe(useChartState, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartState());

    expect(result.current).toStrictEqual({
      cycleMetricSort: expect.anything(),
      findChartsNotice: expect.anything(),
      findMetricSortDirection: expect.anything(),
      isMetricSort: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useChartState());
    const first = result.current;

    rerender();

    expect(result.current.cycleMetricSort).toBe(first.cycleMetricSort);
    expect(result.current.findChartsNotice).toBe(first.findChartsNotice);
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
      expect(findMetricSortDirection([ASCENDING], "events")).toBe("ASC");
      expect(findMetricSortDirection([ASCENDING], "spans")).toBeUndefined();
    });
  });

  describe(cycleMetricSort, () => {
    it("appends ascending, then descending, then removes", () => {
      const appended = cycleMetricSort(undefined, "events");
      const descending = cycleMetricSort(appended, "events");

      expect(appended).toStrictEqual([ASCENDING]);
      expect(descending).toStrictEqual([
        { ...ASCENDING, sortDirection: "DESC" },
      ]);
      expect(cycleMetricSort(descending, "events")).toBeUndefined();
    });
  });

  describe(findChartsNotice, () => {
    it("tells a failed read from one still loading, and an empty from a drawn one", () => {
      const rows: Parameters<typeof findChartsNotice>[0]["rows"] = [];

      expect(findChartsNotice({ isLoaded: true, rows, status: "error" })).toBe(
        "error",
      );
      expect(
        findChartsNotice({ isLoaded: false, rows, status: "loading" }),
      ).toBe("loading");
      expect(findChartsNotice({ isLoaded: true, rows, status: "ready" })).toBe(
        "empty",
      );
    });
  });
});
