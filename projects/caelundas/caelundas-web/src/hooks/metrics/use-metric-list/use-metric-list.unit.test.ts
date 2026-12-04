import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricList } from "./use-metric-list";

describe(useMetricList, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricList());

    expect(result.current).toStrictEqual({
      listChartMetrics: expect.any(Function) as unknown,
      resolveMetrics: expect.any(Function) as unknown,
    });
  });
});
