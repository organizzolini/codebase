import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricCatalogFixture } from "../../../../testing/metrics/metric-catalog";

import { useChartMetrics } from "./use-chart-metrics";

describe(useChartMetrics, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartMetrics(["events"]), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current).toStrictEqual({
      catalog: expect.any(Object) as unknown,
      metrics: ["events"],
    });
  });

  it("drops the dates and keeps the rest in order", () => {
    const { result } = renderHook(
      () => useChartMetrics(["events", "first-start", "duration"]),
      { wrapper: MetricCatalogFixture },
    );

    expect(result.current.metrics).toStrictEqual(["events", "duration"]);
  });
});
