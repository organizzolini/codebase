import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useToolbarFilters } from "./use-toolbar-filters";

import type { UseToolbarFiltersProperties } from "./use-toolbar-filters.types";

const NAVIGATION = {
  next: () => {},
  prev: () => {},
  title: "March 2026",
  today: () => {},
};

const BINDING = {
  layout: "calendar-month",
  onApply: () => {},
  range: { from: "2026-03-01", to: "2026-03-31" },
  timeZone: "UTC",
} as const;

function renderFilters(
  overrides: Partial<UseToolbarFiltersProperties>,
): ReturnType<typeof renderHook<{ toolbarFilters: unknown }, unknown>> {
  return renderHook(() =>
    useToolbarFilters({
      anchor: new Date("2026-03-15T00:00:00Z"),
      createDatePicker: () => undefined,
      layout: "calendar-month",
      navigation: NAVIGATION,
      scale: "month",
      timeZone: "UTC",
      ...overrides,
    }),
  );
}

describe(useToolbarFilters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useToolbarFilters({
        anchor: new Date("2026-03-15T00:00:00Z"),
        createDatePicker: () => undefined,
        layout: "calendar-month",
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
      UseToolbarFiltersProperties["createDatePicker"]
    >(() => BINDING);

    renderFilters({ createDatePicker, filters, onRangeChange });

    expect(createDatePicker).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        layout: "calendar-month",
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
