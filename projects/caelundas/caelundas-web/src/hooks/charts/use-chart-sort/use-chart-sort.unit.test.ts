import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartSort } from "./use-chart-sort";

import type {
  MetricGroup,
  MetricNode,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

const { cycleMetricSort, findChartsNotice, findMetricSortDirection } =
  renderHook(() => useChartSort()).result.current;

function createGroup(
  id: string,
  values: Record<string, [null | number, null | number]>,
  children?: readonly MetricGroup[],
): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    key: id.split(":").at(-1) ?? null,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: Object.entries(values).map(([metric, [value, previous]]) => ({
      metric,
      previous,
      value,
    })),
  };
}

const CHILD_ONE = createGroup("/0:a/1:one", { events: [4, 2], spans: [3, 3] });

const CHILD_TWO = createGroup("/0:a/1:two", { events: [2, 2], spans: [1, 1] });

const PARENT = createGroup(
  "/0:a",
  {
    "covered-percent": [50, 25],
    events: [6, 4],
    "unique-names": [5, null],
  },
  [CHILD_ONE, CHILD_TWO],
);

function toNode(
  group: MetricGroup,
  ancestors: readonly MetricGroup[] = [],
): MetricNode {
  return {
    ancestors,
    group,
    isExpandable: (group.children?.length ?? 0) > 0,
  };
}

describe(useChartSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartSort());

    expect(result.current).toStrictEqual({
      cycleMetricSort: expect.any(Function) as unknown,
      findChartsNotice: expect.any(Function) as unknown,
      findMetricSortDirection: expect.any(Function) as unknown,
    });
  });

  describe(cycleMetricSort, () => {
    const ascending: GroupSort = {
      direction: "asc",
      key: "metric",
      metric: "events",
    };

    it("appends an ascending sort by the metric", () => {
      expect(cycleMetricSort(undefined, "events")).toStrictEqual([ascending]);
      expect(
        cycleMetricSort([{ direction: "asc", key: "name" }], "events"),
      ).toStrictEqual([{ direction: "asc", key: "name" }, ascending]);
    });

    it("turns an ascending sort descending, and keeps the others", () => {
      const other: GroupSort = {
        direction: "asc",
        key: "metric",
        metric: "progressive-events",
      };

      expect(cycleMetricSort([other, ascending], "events")).toStrictEqual([
        other,
        { ...ascending, direction: "desc" },
      ]);
    });

    it("removes a descending sort, and is nothing when none is left", () => {
      const descending: GroupSort = { ...ascending, direction: "desc" };

      expect(
        cycleMetricSort(
          [{ direction: "asc", key: "name" }, descending],
          "events",
        ),
      ).toStrictEqual([{ direction: "asc", key: "name" }]);
      expect(cycleMetricSort([descending], "events")).toBeUndefined();
    });
  });

  describe(findMetricSortDirection, () => {
    it("is the way the metric's sort goes, or nothing without one", () => {
      const sorts: GroupSort[] = [
        { direction: "asc", key: "name" },
        { direction: "desc", key: "metric", metric: "events" },
      ];

      expect(findMetricSortDirection(sorts, "events")).toBe("desc");
      expect(
        findMetricSortDirection(sorts, "progressive-events"),
      ).toBeUndefined();
      expect(findMetricSortDirection(undefined, "events")).toBeUndefined();
    });
  });

  describe(findChartsNotice, () => {
    it("names a failed read first", () => {
      expect(
        findChartsNotice({ data: undefined, rows: [], status: "error" }),
      ).toBe("error");
    });

    it("is loading until an answer arrives", () => {
      expect(
        findChartsNotice({ data: undefined, rows: [], status: "loading" }),
      ).toBe("loading");
    });

    it("is empty when the answer holds no group", () => {
      const data = { groups: [], timezone: "UTC", total: [] };

      expect(findChartsNotice({ data, rows: [], status: "ready" })).toBe(
        "empty",
      );
    });

    it("is nothing when there are groups to chart", () => {
      const data = { groups: [PARENT], timezone: "UTC", total: [] };

      expect(
        findChartsNotice({ data, rows: [toNode(PARENT)], status: "ready" }),
      ).toBeUndefined();
    });
  });
});
