import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getMetric } from "../../../../testing/metrics/metric-catalog";

import { useRowFigures } from "./use-row-figures";

import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

const GROUP: MetricGroup = {
  id: "/0:alpha",
  key: "alpha",
  label: "Alpha",
  level: 0,
  path: null,
  rank: "alpha",
  values: [
    { metric: "events", previous: 4, value: 6 },
    { metric: "first-start", previous: null, value: 1000 },
  ],
};

describe(useRowFigures, () => {
  it("reads a group's value, previous and share of the whole", () => {
    const { result } = renderHook(() =>
      useRowFigures(GROUP, getMetric("events"), 12),
    );

    expect(result.current).toStrictEqual({
      previous: 4,
      share: 50,
      value: 6,
    });
  });

  it("gives no share for a metric that does not add up", () => {
    const { result } = renderHook(() =>
      useRowFigures(GROUP, getMetric("first-start"), 1000),
    );

    expect(result.current.share).toBeNull();
  });

  it("reads a metric the group lacks as unknown", () => {
    const { result } = renderHook(() =>
      useRowFigures(GROUP, getMetric("progressive-events"), 12),
    );

    expect(result.current).toStrictEqual({
      previous: null,
      share: null,
      value: null,
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useRowFigures(GROUP, getMetric("events"), 12),
    );

    expect(result.current).toStrictEqual({ previous: 4, share: 50, value: 6 });
  });
});
