import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayouts } from "./use-layouts";

import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

const { createDatePicker, getLayoutClassName } = renderHook(() => useLayouts())
  .result.current;

describe(useLayouts, () => {
  describe(createDatePicker, () => {
    const context = {
      anchor: new Date("2026-03-04T12:00:00.000Z"),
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
        onApply: onRangeChange,
        range: { from: "2026-03-04", to: "2026-03-17" },
        smallest: undefined,
        timeZone: "America/New_York",
      });
    });

    it.each([
      ["calendar-week", "week"],
      ["calendar-year", "year"],
    ] as const)("offers nothing smaller on %s than its %s", (layout, unit) => {
      const picker = createDatePicker({
        ...context,
        layout,
        onRangeChange: vi.fn<() => void>(),
      });

      expect(picker?.smallest).toBe(unit);
    });

    it("opens on the days each view shows now", () => {
      // A Tuesday, so its week and month both start before it.
      const read = (
        layout: LayoutName,
        options: Readonly<{ lastDay?: string; scale?: TimelineScale }> = {},
      ): unknown =>
        createDatePicker({
          anchor: new Date(Date.UTC(2026, 10, 24, 12)),
          layout,
          onRangeChange: vi.fn<() => void>(),
          scale: "month",
          timeZone: "UTC",
          ...options,
        })?.range;
      const day = { from: "2026-11-24", to: "2026-11-24" };
      const week = { from: "2026-11-22", to: "2026-11-28" };
      const month = { from: "2026-11-01", to: "2026-11-30" };

      expect(read("table", { lastDay: "2026-12-23" })).toStrictEqual({
        from: "2026-11-24",
        to: "2026-12-23",
      });
      expect(read("table")).toStrictEqual(month);
      expect(read("calendar-week")).toStrictEqual(week);
      expect(read("calendar-day")).toStrictEqual(day);
      expect(read("timeline", { scale: "week" })).toStrictEqual(week);
      // The month layout names its own month, not its grid's days.
      expect(read("calendar-month")).toStrictEqual(month);
      expect(read("calendar-year")).toStrictEqual({
        from: "2026-01-01",
        to: "2026-12-31",
      });
    });
  });

  describe(getLayoutClassName, () => {
    it("fills the viewport less the query bar's room on a phone", () => {
      expect(getLayoutClassName(true)).toContain("min-h-[calc(100dvh-6rem)]");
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
