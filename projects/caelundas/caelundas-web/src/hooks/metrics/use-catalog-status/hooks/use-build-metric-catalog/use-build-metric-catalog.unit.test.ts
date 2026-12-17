import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBuildMetricCatalog } from "./use-build-metric-catalog";
import { buildMetricCatalog } from "./use-build-metric-catalog.utilities";

describe(useBuildMetricCatalog, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBuildMetricCatalog());

    expect(result.current).toStrictEqual({
      buildMetricCatalog: expect.any(Function),
    });
  });

  it("hands out the pure builder", () => {
    const { result } = renderHook(() => useBuildMetricCatalog());

    expect(result.current.buildMetricCatalog).toBe(buildMetricCatalog);
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useBuildMetricCatalog());
    const first = result.current;

    rerender();

    expect(result.current.buildMetricCatalog).toBe(first.buildMetricCatalog);
  });
});
