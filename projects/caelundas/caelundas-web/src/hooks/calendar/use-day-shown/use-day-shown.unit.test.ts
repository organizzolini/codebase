import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  getViewWindows,
  parseCalendarDate,
} from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import { useDayShown } from "./use-day-shown";

const { isDayShown } = renderHook(() => useDayShown()).result.current;

const THURSDAY = parseCalendarDate("2026-10-22", new Date());

describe(useDayShown, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDayShown());

    expect(result.current).toStrictEqual({
      isDayShown: expect.any(Function) as unknown,
    });
  });

  describe(isDayShown, () => {
    it("shows the day a day view opens on, and no other", () => {
      expect(isDayShown("2026-10-22", { anchor: THURSDAY, view: "day" })).toBe(
        true,
      );
      expect(isDayShown("2026-10-21", { anchor: THURSDAY, view: "day" })).toBe(
        false,
      );
      expect(isDayShown("2026-10-23", { anchor: THURSDAY, view: "day" })).toBe(
        false,
      );
    });

    it("shows the whole week around the day it opens on", () => {
      expect(isDayShown("2026-10-18", { anchor: THURSDAY, view: "week" })).toBe(
        true,
      );
      expect(isDayShown("2026-10-24", { anchor: THURSDAY, view: "week" })).toBe(
        true,
      );
      expect(isDayShown("2026-10-17", { anchor: THURSDAY, view: "week" })).toBe(
        false,
      );
      expect(isDayShown("2026-10-25", { anchor: THURSDAY, view: "week" })).toBe(
        false,
      );
    });

    it("shows the days of the month around the day it opens on", () => {
      expect(
        isDayShown("2026-10-01", { anchor: THURSDAY, view: "month" }),
      ).toBe(true);
      expect(
        isDayShown("2026-10-31", { anchor: THURSDAY, view: "month" }),
      ).toBe(true);
      expect(
        isDayShown("2026-12-15", { anchor: THURSDAY, view: "month" }),
      ).toBe(false);
    });

    it("gives the Charts and Totals the table's days", () => {
      const options = { agendaDays: 14 };
      const table = getViewWindows("table", THURSDAY, options);

      expect(getViewWindows("charts", THURSDAY, options)).toStrictEqual(table);
      expect(getViewWindows("totals", THURSDAY, options)).toStrictEqual(table);
      expect(
        isDayShown("2026-11-10", {
          anchor: THURSDAY,
          options: { agendaDays: 30 },
          view: "charts",
        }),
      ).toBe(true);
    });

    it("follows the table's days and the timeline's scale", () => {
      expect(
        isDayShown("2026-11-10", {
          anchor: THURSDAY,
          options: { agendaDays: 30 },
          view: "table",
        }),
      ).toBe(true);
      expect(
        isDayShown("2026-12-30", {
          anchor: THURSDAY,
          options: { agendaDays: 30 },
          view: "table",
        }),
      ).toBe(false);
      expect(
        isDayShown("2026-10-20", {
          anchor: THURSDAY,
          options: { scale: "week" },
          view: "timeline",
        }),
      ).toBe(true);
      expect(
        isDayShown("2026-10-29", {
          anchor: THURSDAY,
          options: { scale: "week" },
          view: "timeline",
        }),
      ).toBe(false);
    });
  });
});
