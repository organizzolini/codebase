import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { isOpenAt } from "../use-open-query/open-places.utilities";

import { useOpenPlaces } from "./use-open-places";

const { clearPlaces, findPlaces, setOpenAt, setPlaces, toBlockPlace, toPlace } =
  renderHook(() => useOpenPlaces()).result.current;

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

describe(useOpenPlaces, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenPlaces());

    expect(result.current).toStrictEqual({
      clearPlaces: expect.any(Function),
      findPlaces: expect.any(Function),
      setOpenAt: expect.any(Function),
      setPlaces: expect.any(Function),
      toBlockPlace: expect.any(Function),
      toPlace: expect.any(Function),
    });
  });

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

  describe("setOpenAt", () => {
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
  });
});
