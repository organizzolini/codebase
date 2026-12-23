import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import {
  parseAllDayMode,
  toAllDaySearch,
  toColumnView,
} from "./calendar-all-day.utilities";
import { useAllDay } from "./hooks/use-all-day/use-all-day";

const { formatAllDayLabel, getFittingCount, getNextAllDayMode } = renderHook(
  () => useAllDay(),
).result.current;

const GROUP = createLoadedGroup("Aspect");
const COLUMN = {
  colorOf: undefined,
  colors: undefined,
  day: "2026-03-03",
  expanded: new Set<string>(),
  failed: new Set<string>(),
  spanIndex: 1,
  timeZone: "UTC",
};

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

  describe(toColumnView, () => {
    it("counts a group's events running through the column's own span, in the column's all-day place", () => {
      const view = toColumnView(COLUMN);

      expect(view.place).toBe("a2026-03-03");
      expect(
        view.countOf(createLoadedGroup("Aspect", { spanCounts: [4, 2] })),
      ).toBe(2);
      expect(view.countOf(createLoadedGroup("Aspect"))).toBe(0);
    });

    it.each([
      ["from the day before to the day after", "02T18", "04T06", true],
      ["starting on the day", "03T00", "05T06", false],
      ["ending on the day", "01T18", "03T23", false],
      [
        "ending at the next midnight, so last on the day after",
        "02T18",
        "04T00",
        true,
      ],
      ["ending a minute into the next day", "02T18", "04T00:01", true],
    ])("holds or drops an event %s", (_name, start, end, held) => {
      const at = (time: string): string =>
        `2026-03-${time.length === 5 ? `${time}:00` : time}:00Z`;

      expect(
        toColumnView(COLUMN).holds(
          createRecord("a", at(start), at(end)),
          GROUP,
        ),
      ).toBe(held);
    });

    it("reads the event's days in the data's zone", () => {
      // 04:00 UTC on 4 March is still 3 March in New York, the column's day.
      const record = createRecord(
        "a",
        "2026-03-02T12:00:00Z",
        "2026-03-04T04:00:00Z",
      );

      expect(toColumnView(COLUMN).holds(record, GROUP)).toBe(true);
      expect(
        toColumnView({ ...COLUMN, timeZone: "America/New_York" }).holds(
          record,
          GROUP,
        ),
      ).toBe(false);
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
