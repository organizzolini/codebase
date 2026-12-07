import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricHelpers } from "./use-metric-helpers";

describe(useMetricHelpers, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricHelpers());

    expect(result.current).toStrictEqual({
      createTableNavigation: expect.anything(),
      getSortMetric: expect.anything(),
      sortMetricGroups: expect.anything(),
    });
  });
});
