import { describe, expect, it } from "vitest";

import {
  clearPlaces,
  findPlaces,
  isOpenAt,
  listHoldingCounts,
  listReadGroups,
  readOpenEntry,
  setOpenAt,
  setPlaces,
  toBlockPlace,
  toPlace,
  toPlacedRead,
} from "./open-places.utilities";

const ARIES = "/0:Aries";
const SATURN = "/0:Aries/1:Saturn";
const OTHER_DAY = "2026-12-14";
const DAY = "2026-12-15";

/** Presses a group's pill in a place. */
function toggleAt(
  open: ReadonlySet<string>,
  place: string,
  groupId: string,
): Set<string> {
  return setOpenAt(open, `${place}${groupId}`, !isOpenAt(open, place, groupId));
}

describe("open places", () => {
  it("names each kind of place apart for the same day", () => {
    const kinds = ["all-day", "block", "day", "month", "week"] as const;

    expect(kinds.map((kind) => toPlace(kind, DAY))).toStrictEqual([
      "a2026-12-15",
      "b2026-12-15",
      "2026-12-15",
      "m2026-12-15",
      "w2026-12-15",
    ]);
  });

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

    it("reads a whole level of a place", () => {
      expect(readOpenEntry(`!${DAY}/1:*`)).toMatchObject({
        isClosed: true,
        isEveryGroup: true,
        place: DAY,
      });
    });

    it("reads an id that names no level as a group's", () => {
      expect(readOpenEntry("a")).toMatchObject({ groupId: "a", place: "" });
    });
  });

  describe(setOpenAt, () => {
    it("opens a group on one day and no other", () => {
      const open = toggleAt(new Set(), DAY, ARIES);

      expect(isOpenAt(open, DAY, ARIES)).toBe(true);
      expect(isOpenAt(open, OTHER_DAY, ARIES)).toBe(false);
      expect(isOpenAt(open, "", ARIES)).toBe(false);
    });

    it("closes on one day a group open everywhere", () => {
      const open = toggleAt(new Set([ARIES]), DAY, ARIES);

      expect(isOpenAt(open, DAY, ARIES)).toBe(false);
      expect(isOpenAt(open, OTHER_DAY, ARIES)).toBe(true);
    });

    it("opens again what it closed", () => {
      const closed = toggleAt(new Set([ARIES]), DAY, ARIES);

      expect(isOpenAt(toggleAt(closed, DAY, ARIES), DAY, ARIES)).toBe(true);
    });
  });

  describe(setPlaces, () => {
    it("opens every group of the places alone, one closing on its own after", () => {
      const open = setPlaces(new Set(), [DAY], { isOpen: true });

      expect(isOpenAt(open, DAY, SATURN)).toBe(true);
      expect(isOpenAt(open, OTHER_DAY, SATURN)).toBe(false);
      expect(isOpenAt(toggleAt(open, DAY, ARIES), DAY, ARIES)).toBe(false);
    });

    it("closes every group of the places, those opened alone and everywhere too", () => {
      const open = setPlaces(
        new Set([`${DAY}${SATURN}`, `${OTHER_DAY}${SATURN}`, ARIES]),
        [DAY],
        {
          isOpen: false,
        },
      );

      expect(isOpenAt(open, DAY, ARIES)).toBe(false);
      expect(isOpenAt(open, DAY, SATURN)).toBe(false);
      expect(isOpenAt(open, OTHER_DAY, ARIES)).toBe(true);
      expect(isOpenAt(open, OTHER_DAY, SATURN)).toBe(true);
    });

    it("fills only the places with no choice of their own", () => {
      const open = setPlaces(new Set([`!${DAY}${ARIES}`]), [OTHER_DAY, DAY], {
        isFilling: true,
        isOpen: true,
      });

      expect([...open]).toStrictEqual([`!${DAY}${ARIES}`, `${OTHER_DAY}/*`]);
    });
  });

  describe(clearPlaces, () => {
    const open = new Set([
      `!${DAY}${ARIES}`,
      `!${DAY}/*`,
      `${DAY}${SATURN}`,
      `${OTHER_DAY}/*`,
      ARIES,
    ]);

    it("drops or overrules what would keep a group closed when all open", () => {
      expect(clearPlaces(open, [0], true)).toStrictEqual(
        new Set([
          `!${DAY}/*`,
          `${DAY}${SATURN}`,
          `${DAY}/0:*`,
          `${OTHER_DAY}/*`,
          ARIES,
        ]),
      );
    });

    it("drops or overrules what would keep a group open when all close", () => {
      expect(clearPlaces(open, [0, 1], false)).toStrictEqual(
        new Set([
          `!${DAY}/*`,
          `!${OTHER_DAY}/0:*`,
          `!${OTHER_DAY}/1:*`,
          `${OTHER_DAY}/*`,
          ARIES,
        ]),
      );
    });
  });

  describe("a whole place, one level at a time", () => {
    it("closes the groups of one level and leaves the others open", () => {
      const closed = clearPlaces(new Set([`${DAY}/*`]), [1], false);

      expect(isOpenAt(closed, DAY, ARIES)).toBe(true);
      expect(isOpenAt(closed, DAY, SATURN)).toBe(false);
      expect(findPlaces(closed, [1])).toStrictEqual({
        hasClosed: true,
        hasOpen: false,
      });
      expect(findPlaces(closed, [0])).toStrictEqual({
        hasClosed: false,
        hasOpen: true,
      });
    });

    it("opens the groups of one level and leaves the others closed", () => {
      const open = clearPlaces(new Set([`!${DAY}/*`]), [0], true);

      expect(isOpenAt(open, DAY, ARIES)).toBe(true);
      expect(isOpenAt(open, DAY, SATURN)).toBe(false);
    });

    it("goes back to the whole place's choice, keeping no more than one entry a level", () => {
      const closed = clearPlaces(new Set([`${DAY}/*`]), [0, 1], false);

      expect(clearPlaces(closed, [0, 1], false)).toStrictEqual(closed);
      expect(clearPlaces(closed, [0, 1], true)).toStrictEqual(
        new Set([`${DAY}/*`]),
      );
    });

    it("lets one group open after its level closed", () => {
      const closed = clearPlaces(new Set([`${DAY}/*`]), [0], false);

      expect(isOpenAt(toggleAt(closed, DAY, ARIES), DAY, ARIES)).toBe(true);
    });
  });

  describe(findPlaces, () => {
    it("finds the places' own open and closed groups at the levels", () => {
      expect(
        findPlaces(new Set([`${DAY}${SATURN}`, ARIES]), [1]),
      ).toStrictEqual({
        hasClosed: false,
        hasOpen: true,
      });
      expect(findPlaces(new Set([`!${DAY}${ARIES}`]), [0])).toStrictEqual({
        hasClosed: true,
        hasOpen: false,
      });
      expect(
        findPlaces(new Set([`${DAY}${SATURN}`, ARIES]), [0]),
      ).toStrictEqual({
        hasClosed: false,
        hasOpen: false,
      });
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

  it("names an hour-grid block by its first event", () => {
    expect(toBlockPlace([{ id: "first" }, { id: "second" }])).toBe(
      toPlace("block", "first"),
    );
    expect(toBlockPlace(undefined)).toBe(toPlace("block", ""));
  });

  describe("the year's places", () => {
    it("names a bar by its kind and first day", () => {
      expect(toPlace("year", "2026-01-01")).toBe("y2026-01-01");
      expect(toPlace("half", "2026-07-01")).toBe("h2026-07-01");
      expect(toPlace("quarter", "2026-04-01")).toBe("q2026-04-01");
    });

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
