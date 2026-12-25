import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useMetricCompare } from "./use-metric-compare";

import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";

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
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricCompare(READERS));
    const first = result.current;

    rerender();

    expect(result.current.compareMetricGroups).toBe(first.compareMetricGroups);
    expect(result.current.createGroupCompare).toBe(first.createGroupCompare);
  });

  it("compares by rank or name, reversed when descending", () => {
    const { compareMetricGroups } = renderHook(() => useMetricCompare(READERS))
      .result.current;

    expect(
      compareMetricGroups({ field: "group", order: "ASCENDING" }, [
        LEFT,
        RIGHT,
      ]),
    ).toBeLessThan(0);
    expect(
      compareMetricGroups({ field: "name", order: "DESCENDING" }, [
        LEFT,
        RIGHT,
      ]),
    ).toBeGreaterThan(0);
  });

  it("sorts a group with no value for the metric last, whichever the direction", () => {
    const { compareMetricGroups } = renderHook(
      () =>
        useMetricCompare({
          ...READERS,
          findMetricValue: (values) => values[0],
        }),
      { wrapper: MetricCatalogFixture },
    ).result.current;
    const empty = {
      ...LEFT,
      values: [{ metric: "events", previous: null, value: null }],
    } as MetricGroup;
    const full = {
      ...RIGHT,
      values: [{ metric: "events", previous: null, value: -5 }],
    } as MetricGroup;

    for (const order of ["ASCENDING", "DESCENDING"] as const) {
      const sort = { field: "events", order } as const;

      expect(compareMetricGroups(sort, [empty, full])).toBeGreaterThan(0);
      expect(compareMetricGroups(sort, [full, empty])).toBeLessThan(0);
      expect(compareMetricGroups(sort, [empty, empty])).toBe(0);
    }
  });

  it("breaks the ties of one sort with the next", () => {
    const { createGroupCompare } = renderHook(() => useMetricCompare(READERS))
      .result.current;
    const compare = createGroupCompare([
      { field: "name", order: "ASCENDING" },
      { field: "group", order: "DESCENDING" },
    ]);

    expect(compare(LEFT, { ...RIGHT, label: "A" })).toBeGreaterThan(0);
    expect(compare(LEFT, RIGHT)).toBeLessThan(0);
  });
});
