import { describe, expect, it } from "vitest";

import {
  listHoldingCounts,
  listReadGroups,
  readOpenEntry,
  toPlacedRead,
} from "./open-places.utilities";

const ARIES = "/0:Aries";
const SATURN = "/0:Aries/1:Saturn";
const OTHER_DAY = "2026-12-14";
const DAY = "2026-12-15";

describe("open places", () => {
  describe(readOpenEntry, () => {
    it("reads a group open everywhere", () => {
      expect(readOpenEntry(SATURN)).toStrictEqual({
        groupId: SATURN,
        isClosed: false,
        isEveryGroup: false,
        place: "",
      });
    });

    it("reads a group closed in one place", () => {
      expect(readOpenEntry(`!${DAY}${ARIES}`)).toStrictEqual({
        groupId: ARIES,
        isClosed: true,
        isEveryGroup: false,
        place: DAY,
      });
    });

    it("reads a whole place", () => {
      expect(readOpenEntry(`${DAY}/*`)).toMatchObject({
        isEveryGroup: true,
        place: DAY,
      });
    });

    it("reads a whole facet of a place", () => {
      expect(readOpenEntry(`!${DAY}/1:*`)).toMatchObject({
        isClosed: true,
        isEveryGroup: true,
        place: DAY,
      });
    });

    it("reads an id that names no facet as a group's", () => {
      expect(readOpenEntry("a")).toMatchObject({ groupId: "a", place: "" });
    });
  });

  describe(listReadGroups, () => {
    const open = new Set([
      "/0:Leo",
      `!${OTHER_DAY}/0:Virgo`,
      `${DAY}${ARIES}`,
      `${OTHER_DAY}${ARIES}`,
      "a2026-12-15/*",
      "w2026-12-13/0:Libra",
    ]);

    it("reads once a group open on several days, and those open in a week's or the month's bar", () => {
      expect([...listReadGroups(open, "month")]).toStrictEqual([
        "/0:Leo",
        ARIES,
        "/0:Libra",
      ]);
    });

    it("reads the loaded groups a whole bar opens, and never a column's or a block's", () => {
      const placed = new Set([`a${DAY}${ARIES}`, "b1/*", "m2026-12-01/*"]);

      expect([...listReadGroups(placed, "month", [SATURN])]).toStrictEqual([
        SATURN,
      ]);
    });

    it("reads only what is open everywhere when no place draws read groups", () => {
      expect([...listReadGroups(open)]).toStrictEqual(["/0:Leo"]);
    });

    it("reads what is open in an all-day column, and never what is open only in an hour-grid block", () => {
      const placed = new Set([
        "/0:Leo",
        `${DAY}/0:Virgo`,
        `a${DAY}${ARIES}`,
        `b1${SATURN}`,
        "b1/*",
      ]);

      expect([...listReadGroups(placed, "all-day", [SATURN])]).toStrictEqual([
        "/0:Leo",
        ARIES,
      ]);
    });

    it("reads what is open in the week's own row beside its columns, which a day never draws", () => {
      const placed = new Set([`a${DAY}${ARIES}`, `w2026-12-13${SATURN}`]);

      expect([...listReadGroups(placed, "week")]).toStrictEqual([
        ARIES,
        SATURN,
      ]);
      expect([...listReadGroups(placed, "all-day")]).toStrictEqual([ARIES]);
    });

    it("reads the loaded groups a whole all-day column opens, apart from those closed there", () => {
      const filled = new Set([`!a${DAY}${ARIES}`, `a${DAY}/*`]);

      expect([
        ...listReadGroups(filled, "all-day", [ARIES, SATURN, "/0:Leo"]),
      ]).toStrictEqual([SATURN, "/0:Leo"]);
      expect(
        listReadGroups(new Set([`!a${DAY}/*`]), "all-day", [ARIES]).size,
      ).toBe(0);
      expect(listReadGroups(new Set(["b1/*"]), "all-day", [ARIES]).size).toBe(
        0,
      );
    });
  });

  describe("the year's places", () => {
    it("reads a group in each of its places apart, and none of the month's", () => {
      const placed = new Set([
        "/0:Leo",
        `2026-11${ARIES}`,
        `2026-12${ARIES}`,
        `${DAY}/0:Virgo`,
        "q2026-10-01/*",
        "w2026-12-13/0:Libra",
      ]);

      expect([...listReadGroups(placed, "year", [SATURN])]).toStrictEqual([
        "/0:Leo",
        `2026-11${ARIES}`,
        `2026-12${ARIES}`,
        `q2026-10-01${SATURN}`,
      ]);
    });

    it("reads nothing for a month or bar no year has", () => {
      const placed = new Set([`2026-13${ARIES}`, `q2026-99-01${ARIES}`]);

      expect(listReadGroups(placed, "year").size).toBe(0);
    });

    it("leaves a year's month out of what the month reads", () => {
      expect(listReadGroups(new Set([`2026-12${ARIES}`]), "month").size).toBe(
        0,
      );
    });
  });

  describe(listHoldingCounts, () => {
    it.each([
      ["y2028-01-01", [1]],
      ["h2028-01-01", [1, 2]],
      ["q2028-04-01", [1, 2, 4]],
      ["2028-05", [1, 2, 4]],
      ["2028-12", [1, 5, 7]],
    ])("lists the counts of the bars holding %s", (place, held) => {
      const spans = [
        { first: "2028-01-01", last: "2028-12-31" },
        { first: "2028-01-01", last: "2028-06-30" },
        { first: "2028-01-01", last: "2028-03-31" },
        { first: "2028-04-01", last: "2028-06-30" },
        { first: "2028-07-01", last: "2028-12-31" },
        { first: "2028-07-01", last: "2028-09-30" },
        { first: "2028-10-01", last: "2028-12-31" },
      ];

      expect(
        listHoldingCounts(place, [1, 2, 3, 4, 5, 6, 7], spans),
      ).toStrictEqual(held);
      expect(listHoldingCounts(place, [1])).toStrictEqual([]);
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
});
