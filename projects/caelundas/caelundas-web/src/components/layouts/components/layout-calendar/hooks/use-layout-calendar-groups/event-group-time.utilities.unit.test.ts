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
      expect(ownerOfTimeKey("year-2026")).toBe("year");
      expect(ownerOfTimeKey("month-2026-03")).toBe("month");
      expect(ownerOfTimeKey("week-2026-03-01")).toBe("week");
      expect(ownerOfTimeKey("day-2026-03-04")).toBe("day");
      expect(ownerOfTimeKey("weekday-3")).toBe("weekday");
      expect(ownerOfTimeKey("hour-09")).toBe("hour");
      expect(ownerOfTimeKey("end-month-2026-04")).toBe("end-month");
      expect(ownerOfTimeKey("end-decade-2020")).toBe("end-decade");
      expect(ownerOfTimeKey("century-1900")).toBe("century");
      expect(ownerOfTimeKey("decade-1995")).toBeUndefined();
      expect(ownerOfTimeKey("century-1950")).toBeUndefined();
      expect(ownerOfTimeKey("during_day-2026-03-04")).toBeUndefined();

      expect(ownerOfTimeKey("day_solstice")).toBeUndefined();
      expect(ownerOfTimeKey("duration-hours")).toBeUndefined();
      expect(ownerOfTimeKey("hour-25")).toBeUndefined();
      expect(ownerOfTimeKey("month-2026-13")).toBeUndefined();
      expect(ownerOfTimeKey("weekday-7")).toBeUndefined();
      expect(ownerOfTimeKey("body-mars")).toBeUndefined();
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
        "day-2026-03-04",
      ]);
      expect(matchTimeEntry(event, "end-month", "end-month")).toStrictEqual([
        "end-month-2026-04",
      ]);
      expect(matchTimeEntry(event, "decade", "decade")).toStrictEqual([
        "decade-2020",
      ]);
      expect(matchTimeEntry(event, "end-century", "end-century")).toStrictEqual(
        ["end-century-2000"],
      );
      expect(matchTimeEntry(event, "month", "month-2026-03")).toStrictEqual([
        "month-2026-03",
      ]);
      expect(matchTimeEntry(event, "month", "month-2026-04")).toStrictEqual([]);
    });
  });

  describe(formatTimeKey, () => {
    it("formats valid canonical time keys across all periods and edges and leaves non-time keys unchanged", () => {
      expect(formatTimeKey("year-2026")).toBe("2026");
      expect(formatTimeKey("month-2026-03")).toBe("March 2026");
      expect(formatTimeKey("end-month-2026-04")).toBe("April 2026");
      expect(formatTimeKey("week-2026-03-01")).toBe("Week of March 1, 2026");
      expect(formatTimeKey("day-2026-03-04")).toBe("Wednesday, March 4, 2026");
      expect(formatTimeKey("decade-1990")).toBe("1990s");
      expect(formatTimeKey("end-century-2000")).toBe("2000s");
      expect(formatTimeKey("weekday-3")).toBe("Wednesday");
      expect(formatTimeKey("end-weekday-0")).toBe("Sunday");
      expect(formatTimeKey("hour-00")).toBe("12 AM");
      expect(formatTimeKey("end-hour-00")).toBe("12 AM");
      expect(formatTimeKey("hour-15")).toBe("3 PM");
      expect(formatTimeKey("end-hour-12")).toBe("12 PM");
      expect(formatTimeKey("day_solstice")).toBe("day_solstice");
      expect(formatTimeKey("body-mars")).toBe("body-mars");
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
      expect(matchTimeEntry(ended, "end-year", "end-year")).toStrictEqual([
        "end-year-2026",
      ]);
    });
  });

  describe("a key from the event's own start", () => {
    // 2026-03-04 is a Wednesday; the record carries no local day of its own.
    it("reads the week and the year of an event without a cached local day", () => {
      const event = makeTimeEvent();

      expect(matchTimeEntry(event, "week", "week")).toStrictEqual([
        "week-2026-03-01",
      ]);
      expect(matchTimeEntry(event, "year", "year")).toStrictEqual([
        "year-2026",
      ]);
    });

    it("heads a weekday no week has with its own key, and leaves an unknown key whole", () => {
      expect(formatTimeKey("weekday-9")).toBe("weekday-9");
      expect(formatTimeKey("color_red")).toBe("color_red");
    });
  });
});
