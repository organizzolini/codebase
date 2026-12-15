import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCalendarDatePicker } from "../../../../components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker";

import { useLayouts } from "./use-layouts";

const { createDatePicker, getLayoutClassName } = renderHook(() => useLayouts())
  .result.current;

describe(useLayouts, () => {
  describe(createDatePicker, () => {
    const dates = renderHook(() => useCalendarDatePicker()).result.current;
    const context = {
      anchor: new Date("2026-03-04T12:00:00.000Z"),
      dates,
      lastDay: "2026-03-17",
      scale: "month" as const,
      timeZone: "America/New_York",
    };

    it("has no picker without a way to apply a range", () => {
      expect(
        createDatePicker({
          ...context,
          layout: "table",
          onRangeChange: undefined,
        }),
      ).toBeUndefined();
    });

    it("names the days the view shows, and applies a range as it is handed", () => {
      const onRangeChange = vi.fn<() => void>();
      const picker = createDatePicker({
        ...context,
        layout: "charts",
        onRangeChange,
      });

      expect(picker).toStrictEqual({
        layout: "charts",
        onApply: onRangeChange,
        range: { from: "2026-03-04", to: "2026-03-17" },
        timeZone: "America/New_York",
      });
    });
  });

  describe(getLayoutClassName, () => {
    it("fills the viewport less one strip on a phone", () => {
      expect(getLayoutClassName(true)).toContain("min-h-[calc(100dvh-3rem)]");
    });

    it("takes the room left elsewhere", () => {
      expect(getLayoutClassName(false)).toBe("min-h-0 flex-1");
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLayouts());

    expect(result.current).toStrictEqual({
      createDatePicker: expect.any(Function),
      getLayoutClassName: expect.any(Function),
      readTimeZone: expect.any(Function),
    });
  });
});
