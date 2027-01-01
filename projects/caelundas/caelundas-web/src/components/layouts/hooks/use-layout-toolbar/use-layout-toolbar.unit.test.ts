import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PAGE_SCROLLING_CLASS_NAME } from "../../layouts.constants";

import { useLayoutToolbar } from "./use-layout-toolbar";

describe(useLayoutToolbar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLayoutToolbar({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      handleNavigationChange: expect.any(Function) as unknown,
      isPageScrolling: false,
      layoutClassName: "min-h-0 flex-1",
      toolbarFilters: undefined,
    });
  });

  it("sizes a compact layout and renders filter controls", () => {
    const { result } = renderHook(() =>
      useLayoutToolbar({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        compact: true,
        filters: (date) => date.navigation.title,
        layout: "table",
        timeZone: "UTC",
      }),
    );

    expect(result.current.layoutClassName).toContain(
      "min-h-[calc(100dvh-6rem)]",
    );
    expect(result.current.toolbarFilters).toBeTypeOf("string");
  });

  it("sizes every layout as a phone's when the filters float below", () => {
    const { result } = renderHook(() =>
      useLayoutToolbar({
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        filtersBelow: true,
        layout: "calendar-week",
        timeZone: "UTC",
      }),
    );

    expect(result.current.isPageScrolling).toBe(true);
    expect(result.current.layoutClassName).toBe(PAGE_SCROLLING_CLASS_NAME);
  });
});
