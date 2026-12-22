import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { getMetric } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import { useChartBars } from "./use-chart-bars";

import type { MetricNode } from "../../../../../../../calendar-frame/events-api.types";

const { findMetricValue, formatMetricChange } = renderHook(() =>
  useMetricValues(),
).result.current;
const EVENTS = getMetric("events");

function createNode(id: string, value: number): MetricNode {
  const group = {
    id,
    isPreview: false,
    key: id,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: [{ metric: "events", previous: 1, value }],
  };

  return { ancestors: [], group, isExpandable: false };
}

describe(useChartBars, () => {
  it("returns its result", () => {
    const toSegments = vi.fn(() => []);
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange, toSegments }),
    );

    expect(result.current).toStrictEqual({
      buildChartBars: expect.anything(),
      findWhole: expect.anything(),
      readGroupValue: expect.anything(),
    });
  });

  it("keeps its functions across a rerender, and builds anew for a new toSegments", () => {
    const first = vi.fn(() => []);
    const second = vi.fn(() => []);
    const { rerender, result } = renderHook(
      ({ toSegments }) =>
        useChartBars({ findMetricValue, formatMetricChange, toSegments }),
      { initialProps: { toSegments: first } },
    );
    const before = result.current;

    rerender({ toSegments: first });

    expect(result.current.buildChartBars).toBe(before.buildChartBars);
    expect(result.current.findWhole).toBe(before.findWhole);
    expect(result.current.readGroupValue).toBe(before.readGroupValue);

    rerender({ toSegments: second });

    expect(result.current.buildChartBars).not.toBe(before.buildChartBars);
    expect(result.current.findWhole).toBe(before.findWhole);
  });

  it("reads a group's value and previous value", () => {
    const { result } = renderHook(() =>
      useChartBars({
        findMetricValue,
        formatMetricChange,
        toSegments: () => [],
      }),
    );

    expect(
      result.current.readGroupValue(createNode("a", 4).group, "events"),
    ).toStrictEqual({ previous: 1, value: 4 });
  });

  it("takes the whole as the sum where the metric adds up", () => {
    const { result } = renderHook(() =>
      useChartBars({
        findMetricValue,
        formatMetricChange,
        toSegments: () => [],
      }),
    );
    const rows = [createNode("a", 4), createNode("b", 2)];

    expect(result.current.findWhole(rows, EVENTS)).toBe(6);
  });

  it("marks a bar pending only while its group waits for its contents", () => {
    const { result } = renderHook(() =>
      useChartBars({
        findMetricValue,
        formatMetricChange,
        toSegments: () => [],
      }),
    );
    const waiting = createNode("a", 4);
    const options = { colors: undefined, compare: false, format: () => "4" };

    const bars = result.current.buildChartBars(
      [
        {
          ...waiting,
          group: { ...waiting.group, pending: { count: 3, kind: "groups" } },
        },
        createNode("b", 2),
      ],
      EVENTS,
      options,
    );

    expect(bars.map((bar) => bar.pending)).toStrictEqual([true, false]);
  });

  it("builds a bar for each group with the segments it is given", () => {
    const toSegments = vi.fn(() => []);
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange, toSegments }),
    );
    const options = { colors: undefined, compare: false, format: () => "4" };

    const bars = result.current.buildChartBars(
      [createNode("a", 4)],
      EVENTS,
      options,
    );

    expect(bars).toHaveLength(1);
    expect(bars[0]?.ariaLabel).toBe("a: 4");
    expect(toSegments).toHaveBeenCalledTimes(1);
  });
});
