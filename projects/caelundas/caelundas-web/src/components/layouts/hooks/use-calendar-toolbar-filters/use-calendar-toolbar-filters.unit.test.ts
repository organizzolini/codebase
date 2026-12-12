import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCalendarToolbarFilters } from "./use-calendar-toolbar-filters";

import type { UseCalendarToolbarFiltersProperties } from "./use-calendar-toolbar-filters.types";

const NAVIGATION = {
  next: () => {},
  prev: () => {},
  title: "March 2026",
  today: () => {},
};

function renderFilters(
  overrides: Partial<UseCalendarToolbarFiltersProperties>,
): ReturnType<typeof renderHook<{ toolbarFilters: unknown }, unknown>> {
  return renderHook(() =>
    useCalendarToolbarFilters({
      anchor: new Date("2026-03-15T00:00:00Z"),
      layout: "month",
      navigation: NAVIGATION,
      scale: "month",
      timeZone: "UTC",
      ...overrides,
    }),
  );
}

describe(useCalendarToolbarFilters, () => {
  it("draws no filters without a render function", () => {
    const { result } = renderFilters({});

    expect(result.current).toStrictEqual({ toolbarFilters: undefined });
  });

  it("hands the filters how the period moves and no picker without a range handler", () => {
    const filters = vi.fn<() => string>(() => "filters");

    const { result } = renderFilters({ filters });

    expect(filters).toHaveBeenCalledExactlyOnceWith({
      navigation: NAVIGATION,
      picker: undefined,
    });
    expect(result.current).toStrictEqual({ toolbarFilters: "filters" });
  });

  it("hands the filters a picker applying to the range handler", () => {
    const onRangeChange = vi.fn<() => void>();
    const filters = vi.fn<() => string>(() => "filters");

    renderFilters({ filters, onRangeChange });

    expect(filters).toHaveBeenCalledExactlyOnceWith({
      navigation: NAVIGATION,
      picker: expect.objectContaining({
        layout: "month",
        onApply: onRangeChange,
        timeZone: "UTC",
      }),
    });
  });
});
