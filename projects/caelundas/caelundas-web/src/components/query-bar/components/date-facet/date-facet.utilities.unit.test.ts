import { describe, expect, it, vi } from "vitest";

import { dateRule, filterRule } from "../../../../../testing/event-filters";

import {
  readDates,
  readDateView,
  readRules,
  toDateFacet,
  toDatesSearch,
  toFilterEdit,
} from "./date-facet.utilities";

import type { FilterDateRange } from "./date-facet.types";

const SUN = filterRule("body", "IS_ANY_OF", ["body_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");
const RANGE: FilterDateRange = {
  navigation: {
    next: vi.fn<() => void>(),
    prev: vi.fn<() => void>(),
    title: "2026-03-01 – 2026-03-31",
    today: vi.fn<() => void>(),
  },
  picker: {
    onApply: vi.fn<() => void>(),
    range: { from: "2026-03-01", to: "2026-03-31" },
    timeZone: "UTC",
  },
};

describe("date facet utilities", () => {
  describe(readDates, () => {
    it("reads the date rule's ends, or nothing", () => {
      expect(readDates([SUN, MARCH])).toStrictEqual([
        "2026-03-04",
        "2026-03-20",
      ]);
      expect(readDates([SUN])).toBeUndefined();
      expect(readDates(undefined)).toBeUndefined();
    });
  });

  describe(readDateView, () => {
    it("frames a calendar on its month, and gives a range its ends and scale", () => {
      const grid = [dateRule("2026-11-29", "2027-01-02")];

      expect(readDateView(grid, "calendar-month")).toStrictEqual({
        day: "2026-12-01",
      });
      expect(readDateView(grid, "calendar-year")).toStrictEqual(
        readDateView(grid, "calendar-month"),
      );
      expect(readDateView([MARCH], "timeline")).toStrictEqual({
        day: "2026-03-04",
        lastDay: "2026-03-20",
        scale: "month",
      });
      expect(readDateView([SUN], "table")).toStrictEqual({});
    });
  });

  describe(readRules, () => {
    it("drops the date rule alone", () => {
      expect(readRules([MARCH, SUN])).toStrictEqual([SUN]);
    });
  });

  describe(toDatesSearch, () => {
    it("replaces the date rule, from the first page", () => {
      const search = toDatesSearch({ filter: [MARCH, SUN], page: 3 }, [
        "2026-04-01",
        "2026-04-02",
      ]);

      expect(search).toStrictEqual({
        filter: [SUN, dateRule("2026-04-01", "2026-04-02")],
        page: undefined,
      });
    });
  });

  describe(toDateFacet, () => {
    it("makes the date range one pinned facet of back, the range and forward, with no menu", () => {
      const facet = toDateFacet(RANGE);

      expect(facet).toMatchObject({
        iconOnly: true,
        key: "date",
        label: "Previous",
        pinned: true,
      });
      expect(facet.menu).toBeUndefined();
      expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
        "2026-03-01 – 2026-03-31",
        "Next",
        "Today",
      ]);
    });

    it("hides Today while the days shown include today", () => {
      const facet = toDateFacet({
        navigation: { ...RANGE.navigation, isToday: true },
      });

      expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
        "2026-03-01 – 2026-03-31",
        "Next",
      ]);
    });

    it("jumps to today from the Today button", () => {
      const today = vi.fn<() => void>();
      const facet = toDateFacet({
        navigation: { ...RANGE.navigation, isToday: false, today },
      });

      facet.segments?.find((segment) => segment.key === "today")?.onPress?.();

      expect(today).toHaveBeenCalledExactlyOnceWith();
    });

    it("moves the range by one period from the arrows", () => {
      const facet = toDateFacet(RANGE);

      facet.onPress?.();
      facet.segments?.[1]?.onPress?.();

      expect(RANGE.navigation.prev).toHaveBeenCalledExactlyOnceWith();
      expect(RANGE.navigation.next).toHaveBeenCalledExactlyOnceWith();
    });

    it("opens the date picker from the range button, and nothing when it has no picker", () => {
      const [range] = toDateFacet(RANGE).segments ?? [];
      const [plain] =
        toDateFacet({ navigation: RANGE.navigation }).segments ?? [];

      expect(range?.panel).toBeTypeOf("function");
      expect(plain?.panel).toBeUndefined();
    });
  });

  describe(toFilterEdit, () => {
    it("takes the days out of the rules, null where there are none", () => {
      const hour = filterRule("hour", "GT", [2]);
      const days = dateRule("2026-03-01", "2026-03-31");
      const rules = [{ field: "hour", operator: "GT", values: ["2"] }];

      expect(
        toFilterEdit([filterRule("hour", "GT", ["2"]), days]),
      ).toStrictEqual({ dates: ["2026-03-01", "2026-03-31"], rules });
      expect(toFilterEdit([hour]).dates).toBeNull();
    });
  });
});
