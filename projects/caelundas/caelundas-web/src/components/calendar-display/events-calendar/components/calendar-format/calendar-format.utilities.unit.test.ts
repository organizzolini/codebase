import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventStamp } from "../../../../../hooks/events/use-event-stamp/use-event-stamp";

import { formatCalendarDay } from "./calendar-format.utilities";
const { formatDuration, formatEventStamp } = renderHook(() => useEventStamp())
  .result.current;

describe("calendar-format utilities", () => {
  describe(formatCalendarDay, () => {
    it("writes the day in full", () => {
      expect(formatCalendarDay("2026-03-04")).toBe("Wednesday, March 4, 2026");
    });
  });

  describe(formatDuration, () => {
    it("names no duration as instant", () => {
      expect(formatDuration(0)).toBe("Instant");
    });

    it("skips zero units", () => {
      expect(formatDuration(1500)).toBe("1 day, 1 hour");
      expect(formatDuration(45)).toBe("45 minutes");
    });
  });

  describe(formatEventStamp, () => {
    it("writes the day and time in a zone, with the year on request", () => {
      const date = new Date("2026-03-04T15:30:00.000Z");

      expect(formatEventStamp(date, "UTC")).toContain("Mar 4");
      expect(formatEventStamp(date, "UTC", true)).toContain("2026");
    });
  });
});
