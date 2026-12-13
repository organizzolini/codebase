import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartColors } from "./use-chart-colors";

describe(useChartColors, () => {
  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useChartColors());
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual(first);
    expect(result.current.colorMetricGroups).toBe(first.colorMetricGroups);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useChartColors());

    expect(result.current).toStrictEqual({
      colorMetricGroups: expect.any(Function),
    });
  });
});
