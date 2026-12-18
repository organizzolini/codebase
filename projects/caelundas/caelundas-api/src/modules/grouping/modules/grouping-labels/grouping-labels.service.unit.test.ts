import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupingLabelsService } from "./grouping-labels.service";

const service = new GroupingLabelsService();

describe(GroupingLabelsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingLabelsService);

    expect(instance).toBeInstanceOf(GroupingLabelsService);
  });

  it.each([
    { expected: "2026", field: "year", key: "year_2026" },
    { expected: "March 2026", field: "month", key: "month_2026_03" },
    {
      expected: "Week of March 1, 2026",
      field: "week",
      key: "week_2026_03_01",
    },
    {
      expected: "Wednesday, March 4, 2026",
      field: "day",
      key: "day_2026_03_04",
    },
    { expected: "Sunday", field: "weekday", key: "weekday_0" },
    { expected: "Saturday", field: "weekday", key: "weekday_6" },
    { expected: "12 AM", field: "hour", key: "hour_00" },
    { expected: "3 PM", field: "hour", key: "hour_15" },
    { expected: "12 PM", field: "hour", key: "hour_12" },
  ])("writes the $field key $key as $expected", ({ expected, field, key }) => {
    expect.hasAssertions();
    expect(service.formatDerivedKey(field, key)).toBe(expected);
  });

  it("writes an end field as its start's, and any other key as it is", () => {
    expect.hasAssertions();
    expect(service.formatDerivedKey("end_month", "end_month_2026_03")).toBe(
      "March 2026",
    );
    expect(service.formatDerivedKey("end-month", "end_month_2026_03")).toBe(
      "March 2026",
    );
    expect(
      service.formatDerivedKey("during_month", "during_month_2026_03"),
    ).toBe("March 2026");
    expect(
      service.formatDerivedKey("during-month", "during_month_2026_03"),
    ).toBe("March 2026");
    expect(service.formatDerivedKey("end_hour", "end_hour_07")).toBe("7 AM");
    expect(service.formatDerivedKey("duration", "duration_minutes")).toBe(
      "minutes",
    );
    expect(service.formatDerivedKey("weekday", "weekday_9")).toBe("weekday_9");
    expect(service.formatDerivedKey("hour", "hour_25")).toBe("hour_25");
    expect(service.formatDerivedKey("hour", "hour_ab")).toBe("hour_ab");
    expect(service.formatDerivedKey("year", "plain")).toBe("plain");
    expect(service.formatDerivedKey("", "month_2026_03")).toBe("March 2026");
  });
});
