import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChartColors } from "./use-chart-colors";

describe(useChartColors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartColors());

    expect(result.current).toStrictEqual({
      colorMetricGroups: expect.any(Function),
    });
  });
});
