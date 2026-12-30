import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useYearPeriods } from "../../hooks/use-year-periods/use-year-periods";

import { toYearSpans } from "./calendar-year-grid.utilities";

const { getYearGrid } = renderHook(() => useYearPeriods()).result.current;

const ANCHOR = new Date("2028-03-04T12:00:00.000Z");

describe("calendar year grid utilities", () => {
  describe(toYearSpans, () => {
    it("counts the grid's own bars, in their order", () => {
      const { halves, span } = getYearGrid(ANCHOR);

      expect(toYearSpans(ANCHOR)).toStrictEqual([
        span,
        ...halves.flatMap((half) => [
          half.span,
          ...half.quarters.map((quarter) => quarter.span),
        ]),
      ]);
    });

    it("lists every bar's span, top to bottom", () => {
      expect(
        toYearSpans(ANCHOR).map(({ first, last }) => [first, last]),
      ).toStrictEqual([
        ["2028-01-01", "2028-12-31"],
        ["2028-01-01", "2028-06-30"],
        ["2028-01-01", "2028-03-31"],
        ["2028-04-01", "2028-06-30"],
        ["2028-07-01", "2028-12-31"],
        ["2028-07-01", "2028-09-30"],
        ["2028-10-01", "2028-12-31"],
      ]);
    });
  });
});
