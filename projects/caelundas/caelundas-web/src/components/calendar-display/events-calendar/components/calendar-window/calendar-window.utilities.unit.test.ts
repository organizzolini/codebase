import { describe, expect, it } from "vitest";

import {
  addCalendarDays,
  formatCalendarDate,
  getViewWindows,
  parseCalendarDate,
} from "./calendar-window.utilities";

const THURSDAY = parseCalendarDate("2026-10-22", new Date());

describe("calendar-window utilities", () => {
  describe(addCalendarDays, () => {
    it("moves a day forward and back", () => {
      expect(addCalendarDays("2026-10-31", 1)).toBe("2026-11-01");
      expect(addCalendarDays("2026-03-01", -1)).toBe("2026-02-28");
    });
  });

  describe(formatCalendarDate, () => {
    it("writes the zone's day", () => {
      const date = new Date("2026-10-22T02:00:00.000Z");

      expect(formatCalendarDate(date, "UTC")).toBe("2026-10-22");
      expect(formatCalendarDate(date, "America/Los_Angeles")).toBe(
        "2026-10-21",
      );
    });
  });

  describe(parseCalendarDate, () => {
    it("anchors a day at noon UTC and defaults to today", () => {
      expect(THURSDAY.toISOString()).toBe("2026-10-22T12:00:00.000Z");
      expect(
        parseCalendarDate(undefined, new Date(2026, 0, 5)).toISOString(),
      ).toBe("2026-01-05T12:00:00.000Z");
    });
  });

  describe(getViewWindows, () => {
    it("shows a week from Sunday", () => {
      expect(getViewWindows("week", THURSDAY).visible).toStrictEqual({
        end: new Date("2026-10-25T00:00:00.000Z"),
        start: new Date("2026-10-18T00:00:00.000Z"),
      });
    });

    it("covers both width defaults with no view", () => {
      const { read } = getViewWindows(undefined, THURSDAY);

      expect(read.start.getTime()).toBeLessThanOrEqual(
        getViewWindows("month", THURSDAY).read.start.getTime(),
      );
    });
  });
});
