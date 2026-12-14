import { describe, expect, it } from "vitest";

import { toMetricQuery } from "./use-layout-metrics.utilities";

const OPTIONS = {
  compare: false,
  days: ["2026-03-01", "2026-03-31"],
  filter: undefined,
  grouping: [{ field: "year" }, { field: "month" }],
  readMetrics: ["events", "duration"],
  sort: undefined,
} as const;

describe(toMetricQuery, () => {
  it("reads the days, grouping and metrics, with no events and no selection", () => {
    expect(toMetricQuery(OPTIONS)).toMatchObject({
      days: ["2026-03-01", "2026-03-31"],
      disabled: false,
      extras: { compareToPrevious: false, metrics: ["events", "duration"] },
      grouping: { levels: [{ field: "year" }, { field: "month" }] },
      select: undefined,
    });
  });

  it("measures the period before when asked", () => {
    expect(toMetricQuery({ ...OPTIONS, compare: true }).extras).toMatchObject({
      compareToPrevious: true,
    });
  });

  it("reads pages as large as a calendar's, so no group of a level is cut off", () => {
    expect(toMetricQuery(OPTIONS).pageSize).toBe(500);
  });

  it("leaves a sort by a metric to the layout, sending the others to the API", () => {
    const query = toMetricQuery({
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

  it("reads nothing without a grouping", () => {
    expect(toMetricQuery({ ...OPTIONS, grouping: [] }).disabled).toBe(true);
  });
});
