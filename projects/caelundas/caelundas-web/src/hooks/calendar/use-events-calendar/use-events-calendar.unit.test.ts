import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventsCalendar } from "./use-events-calendar";

const { createDatePicker } = renderHook(() => useEventsCalendar()).result
  .current;

describe(useEventsCalendar, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventsCalendar());

    expect(result.current).toStrictEqual({
      createDatePicker: expect.any(Function) as unknown,
      getViewLayout: expect.any(Function) as unknown,
      readTimeZone: expect.any(Function) as unknown,
    });
  });

  describe("events-calendar utilities", () => {
    describe(createDatePicker, () => {
      const context = {
        agendaDays: 14,
        anchor: new Date("2026-03-04T12:00:00.000Z"),
        scale: "month" as const,
        timeZone: "America/New_York",
      };

      it("has no picker without a way to apply a range", () => {
        expect(
          createDatePicker({
            ...context,
            onRangeChange: undefined,
            view: "table",
          }),
        ).toBeUndefined();
      });

      it("names the days the view shows, and applies a range as it is handed", () => {
        const onRangeChange = vi.fn<() => void>();
        const picker = createDatePicker({
          ...context,
          onRangeChange,
          view: "charts",
        });

        expect(picker).toStrictEqual({
          onApply: onRangeChange,
          range: { from: "2026-03-04", to: "2026-03-17" },
          timeZone: "America/New_York",
          view: "charts",
        });
      });
    });
  });
});
