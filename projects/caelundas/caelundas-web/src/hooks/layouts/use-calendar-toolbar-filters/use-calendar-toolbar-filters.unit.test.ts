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

const BINDING = {
  layout: "month",
  onApply: () => {},
  range: { from: "2026-03-01", to: "2026-03-31" },
  timeZone: "UTC",
} as const;

function renderFilters(
  overrides: Partial<UseCalendarToolbarFiltersProperties>,
): ReturnType<typeof renderHook<{ toolbarFilters: unknown }, unknown>> {
  return renderHook(() =>
    useCalendarToolbarFilters({
      anchor: new Date("2026-03-15T00:00:00Z"),
      createDatePicker: () => undefined,
      layout: "month",
      navigation: NAVIGATION,
      scale: "month",
      timeZone: "UTC",
      ...overrides,
    }),
  );
}

describe(useCalendarToolbarFilters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCalendarToolbarFilters({
        anchor: new Date("2026-03-15T00:00:00Z"),
        createDatePicker: () => undefined,
        layout: "month",
        navigation: NAVIGATION,
        scale: "month",
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({ toolbarFilters: undefined });
  });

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
    const createDatePicker = vi.fn<
      UseCalendarToolbarFiltersProperties["createDatePicker"]
    >(() => BINDING);

    renderFilters({ createDatePicker, filters, onRangeChange });

    expect(createDatePicker).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        layout: "month",
        onRangeChange,
        timeZone: "UTC",
      }),
    );
    expect(filters).toHaveBeenCalledExactlyOnceWith({
      navigation: NAVIGATION,
      picker: BINDING,
    });
  });
});
