import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerCursors } from "./use-picker-cursors";

const {
  formatGridCursor,
  formatMonthCursor,
  getGridCursor,
  getMonthCursor,
  shiftGridCursor,
  shiftMonthCursor,
} = renderHook(() => usePickerCursors()).result.current;

describe(usePickerCursors, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerCursors());

    expect(result.current).toStrictEqual({
      formatGridCursor: expect.any(Function) as unknown,
      formatMonthCursor: expect.any(Function) as unknown,
      getGridCursor: expect.any(Function) as unknown,
      getMonthCursor: expect.any(Function) as unknown,
      shiftGridCursor: expect.any(Function) as unknown,
      shiftMonthCursor: expect.any(Function) as unknown,
    });
  });

  describe(getGridCursor, () => {
    it("opens a grid on the range's year, or the twelve years holding it", () => {
      const range = { from: "2026-11-01", to: "2026-11-30" };

      expect(getGridCursor("month", range)).toBe(2026);
      expect(getGridCursor("year", range)).toBe(2016);
      expect(formatGridCursor("month", 2026)).toBe("2026");
      expect(formatGridCursor("year", 2016)).toBe("2016 – 2027");
      expect(shiftGridCursor("month", 2026, 1)).toBe(2027);
      expect(shiftGridCursor("year", 2016, -1)).toBe(2004);
    });
  });

  describe(getMonthCursor, () => {
    it("names and moves the month cursor", () => {
      expect(formatMonthCursor("2026-11-01")).toBe("Nov 2026");
      expect(getMonthCursor({ from: "2026-11-29", to: "2026-12-05" })).toBe(
        "2026-11-01",
      );
      expect(shiftMonthCursor("2026-12-01", 1)).toBe("2027-01-01");
      expect(shiftMonthCursor("2026-01-01", -1)).toBe("2025-12-01");
    });
  });
});
