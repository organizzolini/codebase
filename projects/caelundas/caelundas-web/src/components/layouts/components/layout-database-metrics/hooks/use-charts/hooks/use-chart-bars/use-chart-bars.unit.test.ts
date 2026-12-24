import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );

    expect(result.current).toStrictEqual({
      buildChartBars: expect.anything(),
      findWhole: expect.anything(),
      readGroupValue: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );
    const before = result.current;

    rerender();

    expect(result.current.buildChartBars).toBe(before.buildChartBars);
    expect(result.current.findWhole).toBe(before.findWhole);
    expect(result.current.readGroupValue).toBe(before.readGroupValue);
  });

  it("reads a group's value and previous value", () => {
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );

    expect(
      result.current.readGroupValue(createNode("a", 4).group, "events"),
    ).toStrictEqual({ previous: 1, value: 4 });
  });

  it("takes the whole as the sum where the metric adds up", () => {
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );
    const rows = [createNode("a", 4), createNode("b", 2)];

    expect(result.current.findWhole(rows, EVENTS)).toBe(6);
  });

  it("marks a bar pending only while its group waits for its contents", () => {
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );
    const waiting = createNode("a", 4);
    const options = { colors: undefined, compare: false, format: () => "4" };

    const bars = result.current.buildChartBars(
      [
        {
          ...waiting,
          group: { ...waiting.group, pending: { kind: "groups" } },
        },
        createNode("b", 2),
      ],
      EVENTS,
      options,
    );

    expect(bars.map((bar) => bar.pending)).toStrictEqual([true, false]);
  });

  it("builds a bar for each group, with its value and share of the whole", () => {
    const { result } = renderHook(() =>
      useChartBars({ findMetricValue, formatMetricChange }),
    );
    const options = { colors: undefined, compare: false, format: () => "4" };

    const bars = result.current.buildChartBars(
      [createNode("a", 3), createNode("b", 1)],
      EVENTS,
      options,
    );

    expect(bars.map((bar) => [bar.value, bar.share])).toStrictEqual([
      [3, "75%"],
      [1, "25%"],
    ]);
  });
});
