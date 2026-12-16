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
    { expected: "2026", field: "year", key: "2026" },
    { expected: "March 2026", field: "month", key: "2026-03" },
    { expected: "Week of March 1, 2026", field: "week", key: "2026-03-01" },
    {
      expected: "Wednesday, March 4, 2026",
      field: "day",
      key: "2026-03-04",
    },
    { expected: "Sunday", field: "weekday", key: "0" },
    { expected: "Saturday", field: "weekday", key: "6" },
    { expected: "12 AM", field: "hour", key: "00" },
    { expected: "3 PM", field: "hour", key: "15" },
    { expected: "12 PM", field: "hour", key: "12" },
  ])("writes the $field key $key as $expected", ({ expected, field, key }) => {
    expect.hasAssertions();
    expect(service.formatDerivedKey(field, key)).toBe(expected);
  });

  it("writes an end field as its start's, and any other key as it is", () => {
    expect.hasAssertions();
    expect(service.formatDerivedKey("end-month", "2026-03")).toBe("March 2026");
    expect(service.formatDerivedKey("during-month", "2026-03")).toBe(
      "March 2026",
    );
    expect(service.formatDerivedKey("end-hour", "07")).toBe("7 AM");
    expect(service.formatDerivedKey("duration", "minutes")).toBe("minutes");
    expect(service.formatDerivedKey("weekday", "9")).toBe("9");
  });
});
