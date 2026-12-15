import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useChartMetrics } from "./use-chart-metrics";

describe(useChartMetrics, () => {
  it("keeps the metrics that are not dates", () => {
    const { result } = renderHook(
      () => useChartMetrics(["first-start", "events"]),
      { wrapper: MetricCatalogFixture },
    );

    expect(result.current).toStrictEqual({ metrics: ["events"] });
  });

  it("falls back to the defaults when only dates are named", () => {
    const { result } = renderHook(() => useChartMetrics(["last-start"]), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current.metrics.length).toBeGreaterThan(1);
  });
});
