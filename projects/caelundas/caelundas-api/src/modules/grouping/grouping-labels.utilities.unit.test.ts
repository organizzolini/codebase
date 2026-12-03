import { describe, expect, it } from "vitest";

import { formatDerivedKey } from "./grouping-labels.utilities";

describe(formatDerivedKey, () => {
  it.each([
    { expected: "2026", field: "year", key: "2026" },
    { expected: "Q1 2026", field: "quarter", key: "2026-Q1" },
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
    expect(formatDerivedKey(field, key)).toBe(expected);
  });

  it("writes an end field as its start's, and any other key as it is", () => {
    expect.hasAssertions();
    expect(formatDerivedKey("end-month", "2026-03")).toBe("March 2026");
    expect(formatDerivedKey("end-hour", "07")).toBe("7 AM");
    expect(formatDerivedKey("duration", "minutes")).toBe("minutes");
    expect(formatDerivedKey("weekday", "9")).toBe("9");
  });
});
