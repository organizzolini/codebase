import { describe, expect, it } from "vitest";

import { toDateChange } from "./use-date-filtering.utilities";

describe(toDateChange, () => {
  it("writes the day in the zone given and starts the pages over", () => {
    const date = new Date(Date.UTC(2026, 2, 4, 2));

    expect(toDateChange(date, "UTC")).toStrictEqual({
      "layout.date": "2026-03-04",
      page: undefined,
    });
    expect(toDateChange(date, "America/New_York")).toStrictEqual({
      "layout.date": "2026-03-03",
      page: undefined,
    });
  });
});
