import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricValues } from "./use-metric-values";

describe(useMetricValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricValues());

    expect(result.current).toStrictEqual({
      findMetricValue: expect.anything(),
      formatMetricChange: expect.anything(),
      formatMetricValue: expect.anything(),
      getMetricOptions: expect.anything(),
      isInstantMetric: expect.anything(),
      listChartMetrics: expect.anything(),
      resolveMetrics: expect.anything(),
    });
  });
});
