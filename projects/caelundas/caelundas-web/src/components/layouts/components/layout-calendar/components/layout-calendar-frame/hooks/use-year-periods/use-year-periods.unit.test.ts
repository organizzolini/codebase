import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useYearPeriods } from "./use-year-periods";

const { getYearGrid } = renderHook(() => useYearPeriods()).result.current;

const ANCHOR = new Date("2028-03-04T12:00:00.000Z");

describe(useYearPeriods, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useYearPeriods());

    expect(result.current).toStrictEqual({
      getYearGrid: expect.any(Function),
      listYearPeriods: expect.any(Function),
    });
  });

  describe("getYearGrid", () => {
    it("holds two halves of two quarters of three months", () => {
      const { halves, label, span } = getYearGrid(ANCHOR);

      expect({ label, span }).toStrictEqual({
        label: "2028",
        span: { first: "2028-01-01", last: "2028-12-31" },
      });
      expect(halves.map((half) => half.label)).toStrictEqual(["H1", "H2"]);
      expect(
        halves.flatMap(({ quarters }) =>
          quarters.map((quarter) => [quarter.label, ...quarter.months]),
        ),
      ).toStrictEqual([
        ["Q1", "2028-01", "2028-02", "2028-03"],
        ["Q2", "2028-04", "2028-05", "2028-06"],
        ["Q3", "2028-07", "2028-08", "2028-09"],
        ["Q4", "2028-10", "2028-11", "2028-12"],
      ]);
    });
  });
});
