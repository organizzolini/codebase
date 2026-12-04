import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerRange } from "./use-picker-range";

const { countRangeDays, formatRange, toLocalDate, toLocalDay, toWindowSearch } =
  renderHook(() => usePickerRange()).result.current;
// A Tuesday, so weeks, months and quarters all start before it.
const TODAY = "2026-11-24";

const november = { from: "2026-11-01", to: "2026-11-30" };

describe(usePickerRange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerRange());

    expect(result.current).toStrictEqual({
      countRangeDays: expect.any(Function) as unknown,
      formatRange: expect.any(Function) as unknown,
      toLocalDate: expect.any(Function) as unknown,
      toLocalDay: expect.any(Function) as unknown,
      toWindowSearch: expect.any(Function) as unknown,
    });
  });

  describe(formatRange, () => {
    it("writes one day alone and many with a dash", () => {
      expect(formatRange({ from: TODAY, to: TODAY })).toBe(TODAY);
      expect(formatRange({ from: TODAY, to: "2026-12-23" })).toBe(
        "2026-11-24 – 2026-12-23",
      );
    });
  });

  describe(countRangeDays, () => {
    it("counts both ends", () => {
      expect(countRangeDays({ from: TODAY, to: TODAY })).toBe(1);
      expect(countRangeDays({ from: "2026-01-01", to: "2026-12-31" })).toBe(
        365,
      );
    });
  });

  describe(toLocalDate, () => {
    it("reads days as local dates and back", () => {
      expect(toLocalDay(toLocalDate("2026-03-01"))).toBe("2026-03-01");
      expect(toLocalDate("2026-03-01").getMonth()).toBe(2);
    });
  });

  describe(toWindowSearch, () => {
    it("gives the table the first day and the days it lists", () => {
      expect(toWindowSearch("table", november)).toStrictEqual({
        date: "2026-11-01",
        days: 30,
      });
    });

    it("gives the Charts and Totals the table's window", () => {
      expect(toWindowSearch("charts", november)).toStrictEqual({
        date: "2026-11-01",
        days: 30,
      });
      expect(toWindowSearch("totals", november)).toStrictEqual({
        date: "2026-11-01",
        days: 30,
      });
    });

    it("caps the table at a year and a day", () => {
      expect(
        toWindowSearch("table", { from: "2026-01-01", to: "2030-01-01" }).days,
      ).toBe(366);
    });

    it("gives the timeline the smallest scale that fits the range", () => {
      expect(toWindowSearch("timeline", { from: TODAY, to: TODAY }).scale).toBe(
        "day",
      );
      expect(
        toWindowSearch("timeline", { from: "2026-11-22", to: "2026-11-28" })
          .scale,
      ).toBe("week");
      expect(toWindowSearch("timeline", november).scale).toBe("month");
      expect(
        toWindowSearch("timeline", { from: "2026-10-01", to: "2026-12-31" })
          .scale,
      ).toBe("quarter");
      expect(
        toWindowSearch("timeline", { from: "2026-01-01", to: "2026-06-30" })
          .scale,
      ).toBe("year");
    });

    it("opens the other views on the first day alone", () => {
      expect(toWindowSearch("month", november)).toStrictEqual({
        date: "2026-11-01",
      });
      expect(toWindowSearch("week", november)).toStrictEqual({
        date: "2026-11-01",
      });
      expect(toWindowSearch("day", november)).toStrictEqual({
        date: "2026-11-01",
      });
    });
  });
});
