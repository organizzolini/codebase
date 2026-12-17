import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricCompare } from "./use-metric-compare";

import type { MetricGroup } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";

const LEFT = {
  id: "a",
  label: "A",
  level: 0,
  rank: "1",
  values: [],
} as unknown as MetricGroup;
const RIGHT = {
  id: "b",
  label: "B",
  level: 0,
  rank: "2",
  values: [],
} as unknown as MetricGroup;

const READERS = {
  compareNatural: (left: string, right: string): number =>
    left.localeCompare(right),
  findMetricValue: () => undefined,
};

describe(useMetricCompare, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricCompare(READERS));

    expect(result.current).toStrictEqual({
      compareMetricGroups: expect.any(Function),
      createGroupCompare: expect.any(Function),
      getSortMetric: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricCompare(READERS));
    const first = result.current;

    rerender();

    expect(result.current.compareMetricGroups).toBe(first.compareMetricGroups);
    expect(result.current.createGroupCompare).toBe(first.createGroupCompare);
    expect(result.current.getSortMetric).toBe(first.getSortMetric);
  });

  it("names the metric a sort measures", () => {
    const { getSortMetric } = renderHook(() => useMetricCompare(READERS)).result
      .current;

    expect(getSortMetric({ sortKey: "COUNT" })).toBe("events");
    expect(getSortMetric({ sortKey: "NAME" })).toBeUndefined();
  });

  it("compares by rank or name, reversed when descending", () => {
    const { compareMetricGroups } = renderHook(() => useMetricCompare(READERS))
      .result.current;

    expect(
      compareMetricGroups({ sortKey: "ORDER" }, [LEFT, RIGHT]),
    ).toBeLessThan(0);
    expect(
      compareMetricGroups({ sortDirection: "DESC", sortKey: "NAME" }, [
        LEFT,
        RIGHT,
      ]),
    ).toBeGreaterThan(0);
  });

  it("sorts a group with no value for the metric last, whichever the direction", () => {
    const { compareMetricGroups } = renderHook(() =>
      useMetricCompare({
        ...READERS,
        findMetricValue: (values) => values[0],
      }),
    ).result.current;
    const empty = {
      ...LEFT,
      values: [{ metric: "events", previous: null, value: null }],
    } as MetricGroup;
    const full = {
      ...RIGHT,
      values: [{ metric: "events", previous: null, value: -5 }],
    } as MetricGroup;

    for (const sortDirection of ["ASC", "DESC"] as const) {
      const sort = {
        metric: "events",
        sortDirection,
        sortKey: "METRIC",
      } as const;

      expect(compareMetricGroups(sort, [empty, full])).toBeGreaterThan(0);
      expect(compareMetricGroups(sort, [full, empty])).toBeLessThan(0);
      expect(compareMetricGroups(sort, [empty, empty])).toBe(0);
    }
  });

  it("breaks the ties of one sort with the next", () => {
    const { createGroupCompare } = renderHook(() => useMetricCompare(READERS))
      .result.current;
    const compare = createGroupCompare([
      { sortKey: "NAME" },
      { sortDirection: "DESC", sortKey: "ORDER" },
    ]);

    expect(compare(LEFT, { ...RIGHT, label: "A" })).toBeGreaterThan(0);
    expect(compare(LEFT, RIGHT)).toBeLessThan(0);
  });
});
