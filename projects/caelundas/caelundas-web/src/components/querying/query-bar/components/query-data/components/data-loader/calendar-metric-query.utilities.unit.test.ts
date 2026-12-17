import { describe, expect, it } from "vitest";

import { toEventGroupingInput } from "../data-api/events-api.utilities";

import { toMetricInputQuery } from "./calendar-metric-query.utilities";

const OPTIONS = {
  compare: false,
  days: ["2026-03-01", "2026-03-31"],
  filter: null,
  grouping: [{ field: "year" }, { field: "month" }],
  readMetrics: ["events", "duration"],
  sort: undefined,
} as const;

describe(toMetricInputQuery, () => {
  it("asks for the whole query", () => {
    expect(toMetricInputQuery(OPTIONS)).toStrictEqual({
      days: ["2026-03-01", "2026-03-31"],
      extras: { compareToPrevious: false, metrics: ["events", "duration"] },
      filter: null,
      grouping: toEventGroupingInput(OPTIONS.grouping),
      page: 1,
      pageSize: 500,
      select: undefined,
      sort: undefined,
    });
  });

  it("reads the days, grouping and metrics, with no events and no selection", () => {
    expect(toMetricInputQuery(OPTIONS)).toMatchObject({
      days: ["2026-03-01", "2026-03-31"],
      extras: { compareToPrevious: false, metrics: ["events", "duration"] },
      grouping: { levels: [{ field: "year" }, { field: "month" }] },
      select: undefined,
    });
  });

  it("measures the period before when asked", () => {
    expect(
      toMetricInputQuery({ ...OPTIONS, compare: true }).extras,
    ).toMatchObject({
      compareToPrevious: true,
    });
  });

  it("reads pages as large as a calendar's, so no group of a level is cut off", () => {
    expect(toMetricInputQuery(OPTIONS).pageSize).toBe(500);
  });

  it("leaves a sort by a metric to the layout, sending the others to the API", () => {
    const query = toMetricInputQuery({
      ...OPTIONS,
      sort: [
        { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
        { sortDirection: "ASC", sortKey: "NAME" },
      ],
    });

    expect(query.sort).toStrictEqual([
      { sortDirection: "ASC", sortKey: "NAME" },
    ]);
  });
});
