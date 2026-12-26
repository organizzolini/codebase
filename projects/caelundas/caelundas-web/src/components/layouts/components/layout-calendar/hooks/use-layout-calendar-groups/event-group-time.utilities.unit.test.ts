import { describe, expect, it } from "vitest";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";

import {
  formatTimeKey,
  matchTimeEntry,
  ownerOfTimeKey,
} from "./event-group-time.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

function makeTimeEvent(
  overrides: Partial<CalendarEventRecord> = {},
): CalendarEventRecord {
  const start = overrides.start ?? new Date("2026-03-04T15:20:00.000Z");
  const end = overrides.end ?? start;

  return {
    attributes: [],
    color: null,
    durationMinutes: Math.floor((end.getTime() - start.getTime()) / 60_000),
    end,
    id: "event-1",
    name: "Event",
    note: "",
    start,
    timezone: "UTC",
    ...overrides,
  };
}

describe("event group time utilities", () => {
  describe(ownerOfTimeKey, () => {
    it("identifies the owning period only when the key value matches the canonical format", () => {
      expect(ownerOfTimeKey("year_2026")).toBe("year");
      expect(ownerOfTimeKey("month_2026_03")).toBe("month");
      expect(ownerOfTimeKey("week_2026_03_01")).toBe("week");
      expect(ownerOfTimeKey("day_2026_03_04")).toBe("day");
      expect(ownerOfTimeKey("weekday_3")).toBe("weekday");
      expect(ownerOfTimeKey("hour_09")).toBe("hour");
      expect(ownerOfTimeKey("end_month_2026_04")).toBe("end_month");
      expect(ownerOfTimeKey("end_decade_2020")).toBe("end_decade");
      expect(ownerOfTimeKey("century_1900")).toBe("century");
      expect(ownerOfTimeKey("decade_1995")).toBeUndefined();
      expect(ownerOfTimeKey("century_1950")).toBeUndefined();
      expect(ownerOfTimeKey("during_day_2026_03_04")).toBeUndefined();

      expect(ownerOfTimeKey("day_solstice")).toBeUndefined();
      expect(ownerOfTimeKey("duration_hours")).toBeUndefined();
      expect(ownerOfTimeKey("hour_25")).toBeUndefined();
      expect(ownerOfTimeKey("month_2026_13")).toBeUndefined();
      expect(ownerOfTimeKey("weekday_7")).toBeUndefined();
      expect(ownerOfTimeKey("body_mars")).toBeUndefined();
    });
  });

  describe(matchTimeEntry, () => {
    it("derives period keys and matches specific keys across edges", () => {
      const event = makeTimeEvent({
        durationMinutes: 90,
        end: new Date("2026-04-05T23:45:00.000Z"),
        start: new Date("2026-03-04T15:20:00.000Z"),
      });

      expect(matchTimeEntry(event, "day", "day")).toStrictEqual([
        "day_2026_03_04",
      ]);
      expect(matchTimeEntry(event, "end_month", "end_month")).toStrictEqual([
        "end_month_2026_04",
      ]);
      expect(matchTimeEntry(event, "decade", "decade")).toStrictEqual([
        "decade_2020",
      ]);
      expect(matchTimeEntry(event, "end_century", "end_century")).toStrictEqual(
        ["end_century_2000"],
      );
      expect(matchTimeEntry(event, "month", "month_2026_03")).toStrictEqual([
        "month_2026_03",
      ]);
      expect(matchTimeEntry(event, "month", "month_2026_04")).toStrictEqual([]);
    });
  });

  describe(formatTimeKey, () => {
    it("formats valid canonical time keys across all periods and edges and leaves non-time keys unchanged", () => {
      expect(formatTimeKey("year_2026")).toBe("2026");
      expect(formatTimeKey("month_2026_03")).toBe("March 2026");
      expect(formatTimeKey("end_month_2026_04")).toBe("April 2026");
      expect(formatTimeKey("week_2026_03_01")).toBe("Week of March 1, 2026");
      expect(formatTimeKey("day_2026_03_04")).toBe("Wednesday, March 4, 2026");
      expect(formatTimeKey("decade_1990")).toBe("1990s");
      expect(formatTimeKey("end_century_2000")).toBe("2000s");
      expect(formatTimeKey("weekday_3")).toBe("Wednesday");
      expect(formatTimeKey("end_weekday_0")).toBe("Sunday");
      expect(formatTimeKey("hour_00")).toBe("12 AM");
      expect(formatTimeKey("end_hour_00")).toBe("12 AM");
      expect(formatTimeKey("hour_15")).toBe("3 PM");
      expect(formatTimeKey("end_hour_12")).toBe("12 PM");
      expect(formatTimeKey("day_solstice")).toBe("day_solstice");
      expect(formatTimeKey("body_mars")).toBe("body_mars");
    });
  });

  describe("an open edge", () => {
    const open = makeTimeEvent({
      durationMinutes: Infinity,
      end: OPEN_END,
      start: OPEN_START,
    });

    it.each([
      "century",
      "day",
      "decade",
      "hour",
      "month",
      "week",
      "weekday",
      "year",
    ])("is in no %s", (period) => {
      expect(matchTimeEntry(open, period, period)).toStrictEqual([]);
      expect(
        matchTimeEntry(open, `end_${period}`, `end_${period}`),
      ).toStrictEqual([]);
    });

    it("is in no period of an open edge, and leaves the other edge its own", () => {
      const ended = { ...open, end: new Date("2026-04-05T23:45:00.000Z") };

      expect(matchTimeEntry(ended, "day", "day")).toStrictEqual([]);
      expect(matchTimeEntry(ended, "end_year", "end_year")).toStrictEqual([
        "end_year_2026",
      ]);
    });
  });

  describe("a key from the event's own start", () => {
    // 2026-03-04 is a Wednesday; the record carries no local day of its own.
    it("reads the week and the year of an event without a cached local day", () => {
      const event = makeTimeEvent();

      expect(matchTimeEntry(event, "week", "week")).toStrictEqual([
        "week_2026_03_01",
      ]);
      expect(matchTimeEntry(event, "year", "year")).toStrictEqual([
        "year_2026",
      ]);
    });

    it("heads a weekday no week has with its own key, and leaves an unknown key whole", () => {
      expect(formatTimeKey("weekday_9")).toBe("weekday_9");
      expect(formatTimeKey("color_red")).toBe("color_red");
    });
  });
});
