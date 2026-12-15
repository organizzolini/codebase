import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventsApi } from "./use-events-api";

describe(useEventsApi, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventsApi());

    expect(result.current).toStrictEqual({
      findMetricCatalog: expect.anything(),
      findMetrics: expect.anything(),
    });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useEventsApi());
    const first = result.current;

    rerender();

    expect(result.current.findMetricCatalog).toBe(first.findMetricCatalog);
    expect(result.current.findMetrics).toBe(first.findMetrics);
  });
});
