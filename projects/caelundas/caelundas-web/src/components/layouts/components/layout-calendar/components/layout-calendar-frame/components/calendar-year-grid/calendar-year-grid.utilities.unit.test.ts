import { describe, expect, it } from "vitest";

import {
  getYearGrid,
  listYearPeriods,
  toYearSpans,
} from "./calendar-year-grid.utilities";

const ANCHOR = new Date("2028-03-04T12:00:00.000Z");

describe("calendar year grid utilities", () => {
  describe(getYearGrid, () => {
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

  describe(toYearSpans, () => {
    it("counts the grid's own bars, in their order", () => {
      expect(toYearSpans(ANCHOR)).toStrictEqual(
        listYearPeriods(getYearGrid(ANCHOR)).map(({ span }) => span),
      );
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
