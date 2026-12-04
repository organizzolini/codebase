import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickerCells } from "./use-picker-cells";

const { formatWeekLabel, listPeriodCells, listWeekCells } = renderHook(() =>
  usePickerCells(),
).result.current;

describe(usePickerCells, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickerCells());

    expect(result.current).toStrictEqual({
      formatWeekLabel: expect.any(Function) as unknown,
      listPeriodCells: expect.any(Function) as unknown,
      listWeekCells: expect.any(Function) as unknown,
    });
  });

  describe(listPeriodCells, () => {
    it("lists twelve months, four quarters, two half-years or twelve years", () => {
      const months = listPeriodCells("month", 2026);

      expect(months).toHaveLength(12);
      expect(months[1]).toStrictEqual({
        label: "Feb",
        range: { from: "2026-02-01", to: "2026-02-28" },
      });
      expect(
        listPeriodCells("quarter", 2026).map((cell) => cell.label),
      ).toStrictEqual(["Q1", "Q2", "Q3", "Q4"]);
      expect(listPeriodCells("half-year", 2026)[1]?.range).toStrictEqual({
        from: "2026-07-01",
        to: "2026-12-31",
      });

      const years = listPeriodCells("year", 2016);

      expect(years).toHaveLength(12);
      expect(years[0]?.label).toBe("2016");
      expect(years[11]?.range.to).toBe("2027-12-31");
    });
  });

  describe(formatWeekLabel, () => {
    it("labels a week as a compact range", () => {
      expect(formatWeekLabel({ from: "2026-11-22", to: "2026-11-28" })).toBe(
        "Nov 22 – 28",
      );
      expect(formatWeekLabel({ from: "2026-11-29", to: "2026-12-05" })).toBe(
        "Nov 29 – Dec 5",
      );
    });
  });

  describe(listWeekCells, () => {
    it("lists every week touching the month, Sunday to Saturday", () => {
      const labels = listWeekCells("2026-11-01").map((cell) => cell.label);

      expect(labels).toStrictEqual([
        "Nov 1 – 7",
        "Nov 8 – 14",
        "Nov 15 – 21",
        "Nov 22 – 28",
        "Nov 29 – Dec 5",
      ]);
      expect(listWeekCells("2026-08-01")[0]?.label).toBe("Jul 26 – Aug 1");
    });
  });
});
