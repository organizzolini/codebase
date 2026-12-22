import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";

import { formatDrawnTimes } from "./calendar-format.utilities";
import { useEventFormat } from "./use-event-format";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const {
  formatDuration,
  formatEventRange,
  formatEventSpan,
  formatEventStamp,
  formatEventWhen,
} = renderHook(() => useEventFormat()).result.current;

const START = new Date("2026-03-04T10:00:00.000Z");
const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: START,
  id: "event",
  name: "Event",
  note: "",
  start: START,
  tags: [],
  timezone: "UTC",
};

describe("calendar-format utilities", () => {
  describe(formatEventStamp, () => {
    it("writes the day and time in the zone", () => {
      expect(formatEventStamp(START, "UTC")).toBe("Mar 4, 10:00 AM");
      expect(formatEventStamp(START, "America/New_York")).toBe(
        "Mar 4, 5:00 AM",
      );
    });
  });

  describe(formatEventRange, () => {
    it("writes the times of a span, and an instant's time alone", () => {
      expect(
        formatEventRange(
          { end: new Date("2026-03-04T11:05:00.000Z"), start: START },
          "UTC",
        ),
      ).toBe("10:00 AM – 11:05 AM");
      expect(formatEventRange(EVENT, "UTC")).toBe("10:00 AM");
    });
  });

  describe(formatEventSpan, () => {
    it("writes the start and the end", () => {
      expect(
        formatEventSpan(START, new Date("2026-03-05T07:40:00.000Z"), "UTC"),
      ).toBe("Mar 4, 10:00 AM – Mar 5, 7:40 AM");
    });

    it("names the years when the span crosses one or lasts a year", () => {
      expect(
        formatEventSpan(
          new Date("2026-12-31T10:00:00.000Z"),
          new Date("2027-01-02T10:00:00.000Z"),
          "UTC",
        ),
      ).toBe("Dec 31, 2026, 10:00 AM – Jan 2, 2027, 10:00 AM");
      expect(
        formatEventSpan(
          new Date("2026-01-26T10:00:00.000Z"),
          new Date("2029-05-08T10:00:00.000Z"),
          "UTC",
        ),
      ).toBe("Jan 26, 2026, 10:00 AM – May 8, 2029, 10:00 AM");
    });
  });

  describe(formatDuration, () => {
    it("names days, hours and minutes, skipping zeros", () => {
      expect(formatDuration(0)).toBe("Instant");
      expect(formatDuration(1500)).toBe("1 day, 1 hour");
    });

    it("names the centuries, decades, years and months of a very long event", () => {
      expect(formatDuration(2678 * 1440 + 12 * 60 + 11)).toBe(
        "7 years, 4 months, 3 days, 12 hours, 11 minutes",
      );
      expect(formatDuration((36_500 + 3650 + 365 + 30) * 1440)).toBe(
        "1 century, 1 decade, 1 year, 1 month",
      );
    });

    it("never counts twelve months in what is left of a year", () => {
      expect(formatDuration(359 * 1440)).toBe("11 months, 29 days");
      expect(formatDuration(364 * 1440)).toBe("11 months, 34 days");
      expect(formatDuration(365 * 1440)).toBe("1 year");
    });
  });

  describe(formatEventWhen, () => {
    it("writes an instant as one moment, in the event's own zone", () => {
      expect(formatEventWhen({ ...EVENT, timezone: "America/New_York" })).toBe(
        "Mar 4, 5:00 AM",
      );
    });

    it("writes a span with how long it lasts", () => {
      expect(
        formatEventWhen({
          ...EVENT,
          durationMinutes: 1500,
          end: new Date("2026-03-05T11:00:00.000Z"),
        }),
      ).toBe("Mar 4, 10:00 AM – Mar 5, 11:00 AM · 1 day, 1 hour");
    });
  });

  describe(formatDrawnTimes, () => {
    it("writes both sides, an instant once, and an open edge as ongoing", () => {
      const end = new Date("2026-03-05T07:40:00.000Z");
      const text = formatDrawnTimes(START, end);

      expect(text).toMatch(
        /^Mar \d+, \d+:\d\d [AP]M – Mar \d+, \d+:\d\d [AP]M$/u,
      );
      expect(text.startsWith(formatDrawnTimes(START, START))).toBe(true);
      expect(formatDrawnTimes(OPEN_START, OPEN_END)).toBe("Ongoing – Ongoing");
      expect(formatDrawnTimes(OPEN_END, OPEN_END)).not.toContain("Ongoing");
    });
  });
});
