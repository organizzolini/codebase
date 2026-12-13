import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getMetric } from "../../../../testing/metrics/metric-catalog";
import { EMPTY_VALUE } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";

import { useMetricValues } from "./use-metric-values";

const EVENTS = getMetric("events");

describe(useMetricValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricValues());

    expect(result.current).toStrictEqual({
      findMetricValue: expect.anything(),
      formatMetricChange: expect.anything(),
      formatMetricValue: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricValues());
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual(first);
    expect(result.current.formatMetricChange).toBe(first.formatMetricChange);
    expect(result.current.formatMetricValue).toBe(first.formatMetricValue);
  });

  it("writes a value and a change from the previous period", () => {
    const { result } = renderHook(() => useMetricValues());
    const { formatMetricChange, formatMetricValue } = result.current;

    expect(formatMetricValue(EVENTS, 1234)).toBe("1,234");
    expect(formatMetricValue(EVENTS, null)).toBe(EMPTY_VALUE);
    expect(formatMetricChange(EVENTS, 3, 2)).toMatchObject({
      direction: "up",
      text: "+1 event",
    });
    expect(formatMetricChange(EVENTS, 2, null).direction).toBe("flat");
  });
});
