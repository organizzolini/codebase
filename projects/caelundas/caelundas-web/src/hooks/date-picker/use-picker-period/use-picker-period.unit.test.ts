import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerPeriod } from "./use-picker-period";

// A Tuesday, so weeks, months and quarters all start before it.
const TODAY = "2026-11-24";
const ANCHOR = new Date(Date.UTC(2026, 10, 24, 12));

const { getPeriod, getPickerRange } = renderHook(() => usePickerPeriod()).result
  .current;

describe(usePickerPeriod, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerPeriod());

    expect(result.current).toStrictEqual({
      getPeriod: expect.any(Function) as unknown,
      getPickerRange: expect.any(Function) as unknown,
      toUtc: expect.any(Function) as unknown,
    });
  });

  describe(getPeriod, () => {
    it("picks the span of each mode that holds a day", () => {
      expect(getPeriod("week", "2026-11-28")).toStrictEqual({
        from: "2026-11-22",
        to: "2026-11-28",
      });
      expect(getPeriod("month", "2026-02-10")).toStrictEqual({
        from: "2026-02-01",
        to: "2026-02-28",
      });
      expect(getPeriod("quarter", "2026-05-05")).toStrictEqual({
        from: "2026-04-01",
        to: "2026-06-30",
      });
      expect(getPeriod("half-year", "2026-05-05")).toStrictEqual({
        from: "2026-01-01",
        to: "2026-06-30",
      });
      expect(getPeriod("year", "2026-05-05")).toStrictEqual({
        from: "2026-01-01",
        to: "2026-12-31",
      });
    });

    it("crosses a year when it shifts a span", () => {
      expect(getPeriod("month", "2026-12-15", 1)).toStrictEqual({
        from: "2027-01-01",
        to: "2027-01-31",
      });
      expect(getPeriod("quarter", "2026-02-15", -1)).toStrictEqual({
        from: "2025-10-01",
        to: "2025-12-31",
      });
    });
  });

  describe(getPickerRange, () => {
    it("opens on the days each view shows now", () => {
      expect(getPickerRange("table", ANCHOR, { agendaDays: 30 })).toStrictEqual(
        {
          from: TODAY,
          to: "2026-12-23",
        },
      );
      expect(getPickerRange("month", ANCHOR, {})).toStrictEqual({
        from: "2026-11-01",
        to: "2026-11-30",
      });
      expect(getPickerRange("week", ANCHOR, {})).toStrictEqual({
        from: "2026-11-22",
        to: "2026-11-28",
      });
      expect(getPickerRange("day", ANCHOR, {})).toStrictEqual({
        from: TODAY,
        to: TODAY,
      });
      expect(
        getPickerRange("timeline", ANCHOR, { scale: "week" }),
      ).toStrictEqual({ from: "2026-11-22", to: "2026-11-28" });
    });
  });
});
