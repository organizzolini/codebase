import { describe, expect, it } from "vitest";

import { getDayListing, getDayRange } from "./calendar-table.utilities";

import type { CalendarEventRecord } from "../events-calendar/components/calendar-loader/calendar-records.types";

const RANGE = getDayRange("2026-03-04", "UTC", 2);

function record(start: string, end: string): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: 0,
    end: new Date(end),
    groups: [],
    id: "e",
    name: "e",
    note: "",
    start: new Date(start),
    tags: [],
    timezone: "UTC",
  };
}

describe("calendar-table utilities", () => {
  describe(getDayRange, () => {
    it("spans the days from the one it opens on", () => {
      expect(RANGE).toStrictEqual({
        from: "2026-03-04",
        through: "2026-03-06",
        timeZone: "UTC",
      });
    });
  });

  describe(getDayListing, () => {
    it("lists an event under the day it begins", () => {
      expect(
        getDayListing(
          record("2026-03-05T10:00:00Z", "2026-03-05T11:00:00Z"),
          RANGE,
        ),
      ).toStrictEqual({ day: "2026-03-05", ongoing: false });
    });

    it("lists one already under way under the first day", () => {
      expect(
        getDayListing(
          record("2026-03-01T10:00:00Z", "2026-03-04T11:00:00Z"),
          RANGE,
        ),
      ).toStrictEqual({ day: "2026-03-04", ongoing: true });
    });

    it("lists none outside the range", () => {
      expect(
        getDayListing(
          record("2026-03-09T10:00:00Z", "2026-03-09T11:00:00Z"),
          RANGE,
        ),
      ).toBeNull();
    });
  });
});
