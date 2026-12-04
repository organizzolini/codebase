import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";
import {
  parseAllDayMode,
  toAllDaySearch,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.utilities";

import { useAllDay } from "./use-all-day";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventCalendarSegment } from "@codebase/presentation";

const { getAllDayRecords, getFittingCount, getNextAllDayMode } = renderHook(
  () => useAllDay(),
).result.current;

function segment(
  day: string,
  record: CalendarEventRecord | undefined,
): EventCalendarSegment<CalendarEventRecord> {
  return {
    day: new Date(day),
    occurrence: { event: { data: record } },
  } as never;
}

describe(useAllDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDay());

    expect(result.current).toStrictEqual({
      getAllDayRecords: expect.any(Function) as unknown,
      getFittingCount: expect.any(Function) as unknown,
      getNextAllDayMode: expect.any(Function) as unknown,
      partitionGroups: expect.any(Function) as unknown,
    });
  });

  describe("the all-day row's utilities", () => {
    describe(getFittingCount, () => {
      const gaps = { gap: 4, moreWidth: 40 };

      it("shows every chip when they fit the width", () => {
        expect(getFittingCount([30, 30, 30], 100, gaps)).toBe(3);
      });

      it("shows as many as fit with room left for the +N button", () => {
        // 30 + 4 + 30 + 4 + 40 = 108 fits 110; a third chip would not.
        expect(getFittingCount([30, 30, 30, 30], 110, gaps)).toBe(2);
      });

      it("shows none but the button when not even one fits", () => {
        expect(getFittingCount([80, 80], 100, gaps)).toBe(0);
      });

      it("hides nothing in a row with no width yet", () => {
        expect(getFittingCount([30, 30], 0, gaps)).toBe(2);
      });

      it("shows no chips of an empty row", () => {
        expect(getFittingCount([], 100, gaps)).toBe(0);
      });
    });

    describe(getAllDayRecords, () => {
      it("lists the events of each day by start", () => {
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
        ).toStrictEqual([early, late]);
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
  });
});
