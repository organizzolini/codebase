import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCalendarDatePicker } from "../../../hooks/page/use-calendar-date-picker/use-calendar-date-picker";

import { createDatePicker } from "./events-calendar.utilities";

describe("events-calendar utilities", () => {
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
});
