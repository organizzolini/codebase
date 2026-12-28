import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useAllDay } from "./use-all-day";

const {
  formatAllDayLabel,
  formatAllWeekLabel,
  getFittingCount,
  getNextAllDayMode,
} = renderHook(() => useAllDay()).result.current;

describe(useAllDay, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDay());

    expect(result.current).toStrictEqual({
      formatAllDayLabel: expect.anything(),
      formatAllWeekLabel: expect.anything(),
      getFittingCount: expect.anything(),
      getNextAllDayMode: expect.anything(),
      partitionGroups: expect.anything(),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useAllDay());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });

  describe("getFittingCount", () => {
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

  describe("getNextAllDayMode", () => {
    it("goes from the slim row to the groups to every event and around", () => {
      expect(getNextAllDayMode("contracted")).toBe("grouped");
      expect(getNextAllDayMode("grouped")).toBe("expanded");
      expect(getNextAllDayMode("expanded")).toBe("contracted");
    });
  });

  describe("formatAllDayLabel", () => {
    it("names one day by its date and several by the first and last", () => {
      expect(formatAllDayLabel(["2026-12-04"])).toBe("Dec 4");
      expect(
        formatAllDayLabel(["2026-12-13", "2026-12-14", "2026-12-19"]),
      ).toBe("Dec 13-19");
      expect(formatAllDayLabel([])).toBeUndefined();
    });

    it("names both months of a week that spans two", () => {
      expect(formatAllDayLabel(["2026-11-29", "2026-12-05"])).toBe(
        "Nov 29-Dec 5",
      );
      expect(formatAllDayLabel(["2026-12-27", "2027-01-02"])).toBe(
        "Dec 27-Jan 2",
      );
    });
  });

  describe("formatAllWeekLabel", () => {
    it("names the week by its number", () => {
      expect(formatAllWeekLabel(["2026-11-29", "2026-12-05"])).toBe("W49");
      expect(formatAllWeekLabel([])).toBeUndefined();
    });
  });
});
