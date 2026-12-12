import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";
import { useAllDay } from "../../../../../hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day";

import { parseAllDayMode, toAllDaySearch } from "./calendar-all-day.utilities";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventCalendarSegment } from "@codebase/presentation";

const {
  formatAllDayLabel,
  getAllDayRecords,
  getFittingCount,
  getNextAllDayMode,
} = renderHook(() => useAllDay()).result.current;

function segment(
  day: string,
  record: CalendarEventRecord | undefined,
): EventCalendarSegment<CalendarEventRecord> {
  return {
    day: new Date(day),
    occurrence: { event: { data: record } },
  } as never;
}

describe("the all-day row's utilities", () => {
  describe(getFittingCount, () => {
    const gaps = { gap: 4, moreWidth: 40 };

    it("shows every pill when they fit the width", () => {
      expect(getFittingCount([30, 30, 30], 100, gaps)).toBe(3);
    });

    it("shows as many as fit with room left for the +N button", () => {
      // 30 + 4 + 30 + 4 + 40 = 108 fits 110; a third pill would not.
      expect(getFittingCount([30, 30, 30, 30], 110, gaps)).toBe(2);
    });

    it("shows none but the button when not even one fits", () => {
      expect(getFittingCount([80, 80], 100, gaps)).toBe(0);
    });

    it("hides nothing in a row with no width yet", () => {
      expect(getFittingCount([30, 30], 0, gaps)).toBe(2);
    });

    it("shows no pills of an empty row", () => {
      expect(getFittingCount([], 100, gaps)).toBe(0);
    });
  });

  describe(getAllDayRecords, () => {
    it("lists the events of each day in the order they came, which the API sorted", () => {
      const early = createRecord("early", "2026-03-01T01:00:00Z");
      const late = createRecord("late", "2026-03-01T09:00:00Z");
      const byDay = getAllDayRecords([
        segment("2026-03-02T00:00:00Z", late),
        segment("2026-03-02T00:00:00Z", early),
        segment("2026-03-03T00:00:00Z", late),
        segment("2026-03-03T00:00:00Z", undefined),
      ]);

      expect(
        byDay.get(new Date("2026-03-02T00:00:00Z").getTime()),
      ).toStrictEqual([late, early]);
      expect(
        byDay.get(new Date("2026-03-03T00:00:00Z").getTime()),
      ).toStrictEqual([late]);
    });
  });

  describe(getNextAllDayMode, () => {
    it("goes from the slim row to the groups to every event and around", () => {
      expect(getNextAllDayMode("contracted")).toBe("grouped");
      expect(getNextAllDayMode("grouped")).toBe("expanded");
      expect(getNextAllDayMode("expanded")).toBe("contracted");
    });
  });

  describe("the all-day link value", () => {
    it("reads c and e, and nothing else", () => {
      expect(parseAllDayMode("c")).toBe("contracted");
      expect(parseAllDayMode("e")).toBe("expanded");
      expect(parseAllDayMode("g")).toBeUndefined();
      expect(parseAllDayMode(undefined)).toBeUndefined();
    });

    it("writes the groups, the default, as none", () => {
      expect(toAllDaySearch("contracted")).toBe("c");
      expect(toAllDaySearch("expanded")).toBe("e");
      expect(toAllDaySearch("grouped")).toBeUndefined();
    });
  });

  describe(formatAllDayLabel, () => {
    it("names one day by its date and several by the week's number", () => {
      expect(formatAllDayLabel(["2026-12-04"])).toBe("Dec 4");
      expect(formatAllDayLabel(["2026-11-29", "2026-12-05"])).toBe("W49");
      expect(formatAllDayLabel([])).toBeUndefined();
    });
  });
});
