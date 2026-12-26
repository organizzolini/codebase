import { describe, expect, it } from "vitest";

import { toTimeRow } from "./attribute-rows.utilities";

describe(toTimeRow, () => {
  it("builds an event column that groups by each period under its prefix", () => {
    const row = toTimeRow(
      [
        ["year", "Year"],
        ["day", "Day"],
      ],
      {
        icon: "circle-stop",
        name: "End",
        note: "When an event ends.",
        prefix: "end_",
        slug: "end",
      },
    );

    expect(row.groupingSteps).toStrictEqual([
      { name: "Year", slug: "end_year" },
      { name: "Day", slug: "end_day" },
    ]);
    expect(row.node).toMatchObject({
      id: "end",
      isFilterable: false,
      isGroupable: true,
      label: "End",
    });
  });
});
