import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";

import {
  getDrawnWeekday,
  getFirstWeekdayDate,
  getMonthGrid,
  getWeekNumber,
  indexMonthEvents,
} from "./month.utilities";

const MARCH = new Date("2026-03-10T12:00:00Z");

describe("the month's utilities", () => {
  describe(getDrawnWeekday, () => {
    it("is the column a drawn day sits in, every column of every month matching its weekday", () => {
      for (let month = 0; month < 36; month += 1) {
        const grid = getMonthGrid(new Date(Date.UTC(2025, month, 15, 12)));

        for (const week of grid.weeks) {
          for (const [column, day] of week.entries()) {
            expect(getDrawnWeekday(grid, day)).toBe(column);
            expect(new Date(`${day}T12:00:00Z`).getUTCDay()).toBe(column);
          }
        }
      }
    });

    it("is none for a day outside the weeks", () => {
      expect(
        getDrawnWeekday(getMonthGrid(MARCH), "2026-06-10"),
      ).toBeUndefined();
    });
  });

  describe(getMonthGrid, () => {
    it("draws whole weeks from the Sunday on or before the first to the Saturday on or after the last", () => {
      const grid = getMonthGrid(MARCH);

      expect(grid.firstDay).toBe("2026-03-01");
      expect(grid.lastDay).toBe("2026-03-31");
      expect(grid.weeks).toHaveLength(5);
      expect(grid.weeks[0]?.[0]).toBe("2026-03-01");
      expect(grid.weeks.at(-1)?.at(-1)).toBe("2026-04-04");
    });

    it("starts before the first when the month does not begin on a Sunday", () => {
      const grid = getMonthGrid(new Date("2026-04-10T12:00:00Z"));

      expect(grid.weeks[0]?.[0]).toBe("2026-03-29");
    });
  });

  describe(indexMonthEvents, () => {
    const grid = getMonthGrid(MARCH);

    it("files an event under every day it runs through", () => {
      const { byDay } = indexMonthEvents(
        [createRecord("a", "2026-03-10T08:00:00Z", "2026-03-12T08:00:00Z")],
        grid,
        "UTC",
      );

      expect([...byDay.keys()]).toStrictEqual([
        "2026-03-10",
        "2026-03-11",
        "2026-03-12",
      ]);
    });

    it("does not reach into the day an event ends at midnight", () => {
      const { byDay } = indexMonthEvents(
        [createRecord("a", "2026-03-10T08:00:00Z", "2026-03-11T00:00:00Z")],
        grid,
        "UTC",
      );

      expect([...byDay.keys()]).toStrictEqual(["2026-03-10"]);
    });

    it("keeps an event to the days the grid draws", () => {
      const { byDay } = indexMonthEvents(
        [createRecord("a", "2026-02-20T00:00:00Z", "2026-03-02T12:00:00Z")],
        grid,
        "UTC",
      );

      expect([...byDay.keys()]).toStrictEqual(["2026-03-01", "2026-03-02"]);
    });

    it("sets apart the events that run through every day of the month", () => {
      const whole = createRecord(
        "whole",
        "2026-02-01T00:00:00Z",
        "2026-05-01T00:00:00Z",
      );
      const { allMonth, byDay } = indexMonthEvents(
        [whole, createRecord("a", "2026-03-10T08:00:00Z")],
        grid,
        "UTC",
      );

      expect(allMonth).toStrictEqual([whole]);
      expect([...byDay.keys()]).toStrictEqual(["2026-03-10"]);
    });

    it("files nothing for a grid with no days", () => {
      expect(
        indexMonthEvents(
          [createRecord("a", "2026-03-10T08:00:00Z")],
          { firstDay: "", lastDay: "", weeks: [] },
          "UTC",
        ),
      ).toStrictEqual({ allMonth: [], byDay: new Map(), byWeek: new Map() });
    });
  });

  describe("the week bars", () => {
    const grid = getMonthGrid(MARCH);

    it("files an event running through a whole week under that week alone, not its days", () => {
      const { allMonth, byDay, byWeek } = indexMonthEvents(
        [createRecord("a", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z")],
        grid,
        "UTC",
      );

      expect(byWeek.get("2026-03-08")).toHaveLength(1);
      expect(byDay.size).toBe(0);
      expect(allMonth).toHaveLength(0);
    });

    it("splits an event across weeks: the whole weeks in their bars, the partial ones in their days", () => {
      const { byDay, byWeek } = indexMonthEvents(
        [createRecord("a", "2026-03-04T00:00:00Z", "2026-03-17T00:00:00Z")],
        grid,
        "UTC",
      );

      expect([...byWeek.keys()]).toStrictEqual(["2026-03-08"]);
      expect([...byDay.keys()]).toStrictEqual([
        "2026-03-04",
        "2026-03-05",
        "2026-03-06",
        "2026-03-07",
        "2026-03-15",
        "2026-03-16",
      ]);
    });

    it("keeps a month-long event in the All month bar only", () => {
      const { allMonth, byDay, byWeek } = indexMonthEvents(
        [createRecord("a", "2026-02-20T00:00:00Z", "2026-04-10T00:00:00Z")],
        grid,
        "UTC",
      );

      expect(allMonth).toHaveLength(1);
      expect(byDay.size + byWeek.size).toBe(0);
    });
  });

  describe(getFirstWeekdayDate, () => {
    it("is the first day itself when it is that weekday", () => {
      expect(getFirstWeekdayDate("2026-10-01", 4)).toBe("2026-10-01");
    });

    it("is the next date with the weekday, Sunday being 0, within the month", () => {
      expect(getFirstWeekdayDate("2026-10-01", 2)).toBe("2026-10-06");
      expect(getFirstWeekdayDate("2026-10-01", 0)).toBe("2026-10-04");
      expect(getFirstWeekdayDate("2026-03-01", 6)).toBe("2026-03-07");
    });
  });

  describe(getWeekNumber, () => {
    it("numbers a Sunday-first week by the ISO week of its Thursday", () => {
      expect(getWeekNumber("2026-03-08")).toBe(11);
      expect(getWeekNumber("2026-11-29")).toBe(49);
      expect(getWeekNumber("2026-12-27")).toBe(53);
      expect(getWeekNumber("2027-01-03")).toBe(1);
    });
  });
});
