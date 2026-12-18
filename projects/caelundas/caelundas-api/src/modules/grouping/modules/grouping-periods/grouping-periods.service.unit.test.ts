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

  describe("listDays", () => {
    it("lists every local day in the range as YYYY-MM-DD", () => {
      expect.hasAssertions();

      expect(service.listDays(["2026-03-30", "2026-04-02"])).toStrictEqual([
        "2026-03-30",
        "2026-03-31",
        "2026-04-01",
        "2026-04-02",
      ]);
      expect(service.listDays(["2026-04-05", "2026-04-03"])).toStrictEqual([]);
    });
  });

  describe("listKeys", () => {
    it("lists every period the days touch as time keys", () => {
      expect.hasAssertions();

      const days: DateRange = ["2026-03-30", "2026-04-03"];

      expect(service.listKeys("day", days)).toStrictEqual([
        "day_2026_03_30",
        "day_2026_03_31",
        "day_2026_04_01",
        "day_2026_04_02",
        "day_2026_04_03",
      ]);
      expect(service.listKeys("week", days)).toStrictEqual(["week_2026_03_29"]);
      expect(service.listKeys("month", days, "during_")).toStrictEqual([
        "during_month_2026_03",
        "during_month_2026_04",
      ]);
      expect(service.listKeys("year", days)).toStrictEqual(["year_2026"]);
    });

    it("lists the weeks by their Sunday across a week boundary", () => {
      expect.hasAssertions();

      expect(
        service.listKeys("week", ["2026-03-28", "2026-04-05"]),
      ).toStrictEqual([
        "week_2026_03_22",
        "week_2026_03_29",
        "week_2026_04_05",
      ]);
    });

    it("lists a year of days in a year's worth of keys", () => {
      expect.hasAssertions();

      expect(
        service.listKeys("day", ["2026-01-01", "2026-12-31"]),
      ).toHaveLength(365);
      expect(
        service.listKeys("year", ["2026-01-01", "2026-12-31"]),
      ).toStrictEqual(["year_2026"]);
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

      expect(
        service.toDays("during_month", "during_month_2026_02"),
      ).toStrictEqual(["2026-02-01", "2026-02-28"]);
      expect(
        service.toDays("during-month", "during_month_2026_02"),
      ).toStrictEqual(["2026-02-01", "2026-02-28"]);
      expect(
        service.toDays("during_week", "during_week_2026_03_29"),
      ).toStrictEqual(["2026-03-29", "2026-04-04"]);
      expect(service.toDays("during_year", "during_year_2028")).toStrictEqual([
        "2028-01-01",
        "2028-12-31",
      ]);
      expect(
        service.toDays("during_day", "during_day_2026_03_30"),
      ).toStrictEqual(["2026-03-30", "2026-03-30"]);
      expect(service.toDays("", "during_month_2026_02")).toStrictEqual([
        "2026-02-01",
        "2026-02-28",
      ]);
      expect(service.toDays("tag:*", "during_month_2026_02")).toStrictEqual([
        "2026-02-01",
        "2026-02-28",
      ]);
      expect(service.toDays("", "month_2026_02")).toBeNull();
      expect(service.toDays("", "during_month")).toBeNull();
      expect(service.toDays("month", "month_2026_02")).toBeNull();
    });

    it("reads a leap day as the last day of February", () => {
      expect.hasAssertions();

      expect(
        service.toDays("during_month", "during_month_2028_02"),
      ).toStrictEqual(["2028-02-01", "2028-02-29"]);
    });

    it.each([
      "during_month_abc",
      "during_month_2026_2",
      "during_month_2026_13",
      "during_month_2026_02_01",
      "month_2026_02",
    ])("answers null for the malformed month key %s", (key) => {
      expect.hasAssertions();

      expect(service.toDays("during_month", key)).toBeNull();
    });

    it.each(["during_day_abc", "during_day_2026_02_30"])(
      "answers null for the malformed day key %s",
      (key) => {
        expect.hasAssertions();

        expect(service.toDays("during_day", key)).toBeNull();
      },
    );

    it.each(["during_week_2026_03_30", "during_week_2026_02_31"])(
      "answers null for the week key %s, which is no Sunday",
      (key) => {
        expect.hasAssertions();

        expect(service.toDays("during_week", key)).toBeNull();
      },
    );

    it("answers null for a year key that is not a year", () => {
      expect.hasAssertions();

      expect(service.toDays("during_year", "during_year_abc")).toBeNull();
    });
  });

  describe("periodOf", () => {
    it("reads the period a During field names, and none for any other", () => {
      expect.hasAssertions();

      expect(service.periodOf("during_week")).toBe("week");
      expect(service.periodOf("during-week")).toBe("week");
      expect(service.periodOf("during_hour")).toBeNull();
      expect(service.periodOf("during-hour")).toBeNull();
      expect(service.periodOf("week")).toBeNull();
    });
  });
});
