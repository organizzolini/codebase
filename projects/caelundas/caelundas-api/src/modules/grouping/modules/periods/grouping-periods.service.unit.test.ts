import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupingPeriodsService } from "./grouping-periods.service";

import type { DateRange } from "../../../filtering/filtering.types";

const service = new GroupingPeriodsService();

describe(GroupingPeriodsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingPeriodsService);

    expect(instance).toBeInstanceOf(GroupingPeriodsService);
  });

  describe("intersect", () => {
    it("keeps the days the ranges share when they overlap", () => {
      expect.hasAssertions();

      expect(
        service.intersect(
          ["2026-03-30", "2026-04-03"],
          ["2026-04-01", "2026-04-30"],
        ),
      ).toStrictEqual(["2026-04-01", "2026-04-03"]);
    });

    it("keeps the inner range when one holds the other", () => {
      expect.hasAssertions();

      expect(
        service.intersect(
          ["2026-04-02", "2026-04-03"],
          ["2026-04-01", "2026-04-30"],
        ),
      ).toStrictEqual(["2026-04-02", "2026-04-03"]);
    });

    it("ends before it begins when the ranges share no day", () => {
      expect.hasAssertions();

      expect(
        service.intersect(
          ["2026-03-30", "2026-04-03"],
          ["2026-05-01", "2026-05-31"],
        ),
      ).toStrictEqual(["2026-05-01", "2026-04-03"]);
    });
  });

  describe("listKeys", () => {
    it("lists every period the days touch", () => {
      expect.hasAssertions();

      const days: DateRange = ["2026-03-30", "2026-04-03"];

      expect(service.listKeys("day", days)).toStrictEqual([
        "2026-03-30",
        "2026-03-31",
        "2026-04-01",
        "2026-04-02",
        "2026-04-03",
      ]);
      expect(service.listKeys("week", days)).toStrictEqual(["2026-03-29"]);
      expect(service.listKeys("month", days)).toStrictEqual([
        "2026-03",
        "2026-04",
      ]);
      expect(service.listKeys("year", days)).toStrictEqual(["2026"]);
    });

    it("lists the weeks by their Sunday across a week boundary", () => {
      expect.hasAssertions();

      expect(
        service.listKeys("week", ["2026-03-28", "2026-04-05"]),
      ).toStrictEqual(["2026-03-22", "2026-03-29", "2026-04-05"]);
    });

    it("lists a year of days in a year's worth of keys", () => {
      expect.hasAssertions();

      expect(
        service.listKeys("day", ["2026-01-01", "2026-12-31"]),
      ).toHaveLength(365);
      expect(
        service.listKeys("year", ["2026-01-01", "2026-12-31"]),
      ).toStrictEqual(["2026"]);
    });

    it("lists no keys when the days are empty", () => {
      expect.hasAssertions();

      expect(
        service.listKeys("month", ["2026-04-05", "2026-04-03"]),
      ).toStrictEqual([]);
    });
  });

  describe("toDays", () => {
    it("reads a During key as its days, and no other field's", () => {
      expect.hasAssertions();

      expect(service.toDays("during-month", "2026-02")).toStrictEqual([
        "2026-02-01",
        "2026-02-28",
      ]);
      expect(service.toDays("during-week", "2026-03-29")).toStrictEqual([
        "2026-03-29",
        "2026-04-04",
      ]);
      expect(service.toDays("during-year", "2028")).toStrictEqual([
        "2028-01-01",
        "2028-12-31",
      ]);
      expect(service.toDays("during-day", "2026-03-30")).toStrictEqual([
        "2026-03-30",
        "2026-03-30",
      ]);
      expect(service.toDays("month", "2026-02")).toBeNull();
    });

    it("reads a leap day as the last day of February", () => {
      expect.hasAssertions();

      expect(service.toDays("during-month", "2028-02")).toStrictEqual([
        "2028-02-01",
        "2028-02-29",
      ]);
    });

    it.each(["abc", "2026-2", "2026-13", "2026-02-01"])(
      "answers null for the malformed month key %s",
      (key) => {
        expect.hasAssertions();

        expect(service.toDays("during-month", key)).toBeNull();
      },
    );

    it.each(["abc", "2026-02-30"])(
      "answers null for the malformed day key %s",
      (key) => {
        expect.hasAssertions();

        expect(service.toDays("during-day", key)).toBeNull();
      },
    );

    it.each(["2026-03-30", "2026-02-31"])(
      "answers null for the week key %s, which is no Sunday",
      (key) => {
        expect.hasAssertions();

        expect(service.toDays("during-week", key)).toBeNull();
      },
    );

    it("answers null for a year key that is not a year", () => {
      expect.hasAssertions();

      expect(service.toDays("during-year", "abc")).toBeNull();
    });
  });

  describe("periodOf", () => {
    it("reads the period a During field names, and none for any other", () => {
      expect.hasAssertions();

      expect(service.periodOf("during-week")).toBe("week");
      expect(service.periodOf("during-hour")).toBeNull();
      expect(service.periodOf("week")).toBeNull();
    });
  });
});
