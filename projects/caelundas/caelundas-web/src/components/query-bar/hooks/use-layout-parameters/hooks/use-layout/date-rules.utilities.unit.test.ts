import { afterEach, describe, expect, it, vi } from "vitest";

import { readDates } from "@codebase/presentation";

import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../../../../../testing/event-filters";

import { readDateView } from "./date-rules.utilities";

const SUN = filterRule("body", "IS", ["body_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");
describe("date rules utilities", () => {
  describe(readDateView, () => {
    it("frames a calendar on its month, and gives a range its ends and scale", () => {
      const grid = [dateRule("2026-11-29", "2027-01-02")];

      expect(readDateView(readDates(grid), "calendar-month")).toStrictEqual({
        day: "2026-12-01",
      });
      expect(readDateView(readDates(grid), "calendar-year")).toStrictEqual(
        readDateView(readDates(grid), "calendar-month"),
      );
      expect(readDateView(readDates([MARCH]), "timeline")).toStrictEqual({
        day: "2026-03-04",
        lastDay: "2026-03-20",
        scale: "month",
      });
      expect(readDateView(readDates([SUN]), "table")).toStrictEqual({});
    });
  });

  describe("a period named in words", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("is this month wherever the link is opened, January in January", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2027-01-15T12:00:00Z"));

      expect(
        readDateView(readDates([periodRule("this-month")]), "calendar-month"),
      ).toStrictEqual({ day: "2027-01-01" });
    });
  });
});
