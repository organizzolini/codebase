import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMetricNavigation } from "./use-metric-navigation";

import type { UseMetricNavigationOptions } from "./use-metric-navigation.types";

function createOptions(): UseMetricNavigationOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    lastDay: "2026-03-07",
    onNavigationChange: vi.fn<() => void>(),
    onRangeChange: vi.fn<() => void>(),
    timeZone: "America/New_York",
  };
}

describe(useMetricNavigation, () => {
  it("returns its result", () => {
    const options = createOptions();
    const { result } = renderHook(() => useMetricNavigation(options));

    expect(result.current).toStrictEqual({
      navigation: expect.objectContaining({
        title: "2026-03-01 – 2026-03-07",
      }) as unknown,
    });
  });

  it("keeps the same navigation across a rerender", () => {
    const options = createOptions();
    const { rerender, result } = renderHook(() => useMetricNavigation(options));
    const first = result.current.navigation;

    rerender();

    expect(result.current.navigation).toBe(first);
    expect(options.onNavigationChange).toHaveBeenCalledTimes(1);
  });

  it("tells the toolbar the days it steps by", () => {
    const options = createOptions();
    const { result } = renderHook(() => useMetricNavigation(options));

    expect(options.onNavigationChange).toHaveBeenCalledWith(
      result.current.navigation,
    );
  });

  it("steps the range by its own length", () => {
    const options = createOptions();
    const { result } = renderHook(() => useMetricNavigation(options));

    result.current.navigation.next();

    expect(options.onRangeChange).toHaveBeenCalledWith({
      from: "2026-03-08",
      to: "2026-03-14",
    });
  });
});
