import { describe, expect, it } from "vitest";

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
    color: null,
    durationMinutes: Math.floor((end.getTime() - start.getTime()) / 60_000),
    end,
    id: "event-1",
    name: "Event",
    note: "",
    start,
    tags: [],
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
      expect(ownerOfTimeKey("during_day_2026_03_04")).toBe("during_day");
      expect(ownerOfTimeKey("duration_hours")).toBe("duration");

      expect(ownerOfTimeKey("day_solstice")).toBeUndefined();
      expect(ownerOfTimeKey("duration_short")).toBeUndefined();
      expect(ownerOfTimeKey("hour_25")).toBeUndefined();
      expect(ownerOfTimeKey("month_2026_13")).toBeUndefined();
      expect(ownerOfTimeKey("weekday_7")).toBeUndefined();
      expect(ownerOfTimeKey("body_planet_mars")).toBeUndefined();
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
      expect(
        matchTimeEntry(event, "during_month", "during_month"),
      ).toStrictEqual(["during_month_2026_03", "during_month_2026_04"]);
      expect(matchTimeEntry(event, "duration", "duration")).toStrictEqual([
        "duration_hours",
      ]);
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
      expect(formatTimeKey("during_day_2026_03_04")).toBe(
        "Wednesday, March 4, 2026",
      );
      expect(formatTimeKey("weekday_3")).toBe("Wednesday");
      expect(formatTimeKey("end_weekday_0")).toBe("Sunday");
      expect(formatTimeKey("hour_00")).toBe("12 AM");
      expect(formatTimeKey("end_hour_00")).toBe("12 AM");
      expect(formatTimeKey("hour_15")).toBe("3 PM");
      expect(formatTimeKey("end_hour_12")).toBe("12 PM");
      expect(formatTimeKey("duration_hours")).toBe("hours");
      expect(formatTimeKey("day_solstice")).toBe("day_solstice");
      expect(formatTimeKey("body_planet_mars")).toBe("body_planet_mars");
    });

    it.each(["day", "hour", "month", "week", "weekday", "year"])(
      "gives an open start no %s, and an open end none",
      (period) => {
        const event = {
          ...makeTimeEvent(),
          durationMinutes: null,
          end: null,
          start: null,
          startLocalDay: null,
          startLocalHour: null,
        };

        expect(matchTimeEntry(event, period, period)).toStrictEqual([]);
        expect(
          matchTimeEntry(event, `end_${period}`, `end_${period}`),
        ).toStrictEqual([]);
      },
    );

    it("runs an open span through every year to the end of the data, with no length", () => {
      const event = {
        ...makeTimeEvent({ start: new Date("2099-03-04T15:20:00.000Z") }),
        durationMinutes: null,
        end: null,
      };

      expect(matchTimeEntry(event, "during_year", "during_year")).toStrictEqual(
        ["during_year_2099", "during_year_2100"],
      );
      expect(matchTimeEntry(event, "duration", "duration")).toStrictEqual([]);
      expect(
        matchTimeEntry(
          { ...event, end: new Date("1901-02-01T00:00:00.000Z"), start: null },
          "during_year",
          "during_year",
        ),
      ).toStrictEqual(["during_year_1900", "during_year_1901"]);
    });
  });
});
