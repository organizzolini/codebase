import { describe, expect, it } from "vitest";

import {
  getYearGrid,
  listHoldingCounts,
  toPlacedRead,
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

  describe(toPlacedRead, () => {
    it("reads a month by its days, to the end of a leap February", () => {
      expect(toPlacedRead("2028-02", null)).toStrictEqual({
        days: ["2028-02-01", "2028-02-29"],
        filter: null,
      });
    });

    it.each([
      ["y2028-01-01", "2028-01-01", "2028-12-31"],
      ["h2028-07-01", "2028-07-01", "2028-12-31"],
      ["q2028-10-01", "2028-10-01", "2028-12-31"],
    ])(
      "reads the bar %s by what runs through its span",
      (place, first, last) => {
        const read = toPlacedRead(place, null);

        expect(read.days).toStrictEqual([first, last]);
        expect(JSON.stringify(read.filter)).toContain(
          `["${first}","${first}"]`,
        );
        expect(JSON.stringify(read.filter)).toContain(`["${last}","${last}"]`);
      },
    );
  });

  describe(listHoldingCounts, () => {
    it.each([
      ["y2026-01-01", [1]],
      ["h2026-01-01", [1, 2]],
      ["q2026-04-01", [1, 2, 4]],
      ["2026-05", [1, 2, 4]],
      ["2026-12", [1, 5, 7]],
    ])("lists the counts of the bars holding %s", (place, held) => {
      const spans = toYearSpans(ANCHOR);

      expect(
        listHoldingCounts(place, [1, 2, 3, 4, 5, 6, 7], spans),
      ).toStrictEqual(held);
      expect(listHoldingCounts(place, [1])).toStrictEqual([]);
    });
  });
});
