import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartParts } from "./use-chart-parts";

describe(useChartParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartParts());

    expect(result.current).toStrictEqual({
      buildChartBars: expect.anything(),
      colorMetricGroups: expect.anything(),
      cycleMetricSort: expect.anything(),
      findChartsNotice: expect.anything(),
      findMetricSortDirection: expect.anything(),
      formatMetricValueCompact: expect.anything(),
      listChartMetrics: expect.anything(),
    });
  });
});
