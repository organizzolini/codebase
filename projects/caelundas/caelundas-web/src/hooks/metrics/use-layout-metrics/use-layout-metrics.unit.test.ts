import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../testing/calendar/calendar-api";
import { useRangeDates } from "../../query-data/use-range-dates/use-range-dates";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useLayoutMetrics } from "./use-layout-metrics";

import type { UseLayoutMetricsOptions } from "./use-layout-metrics.types";

function createOptions(
  change: Partial<UseLayoutMetricsOptions> = {},
): UseLayoutMetricsOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
    metrics: ["events"],
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...change,
  };
}

const DAYS = ["2026-03-01", "2026-03-31"];

describe(useLayoutMetrics, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() =>
      useLayoutMetrics(options, { ...useMetricTree(), ...useRangeDates() }),
    );

    expect(result.current).toStrictEqual({
      data: undefined,
      days: DAYS,
      error: undefined,
      readMetrics: ["events"],
      refetch: expect.any(Function) as () => void,
      status: "loading",
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });
  });

  it("reads the period before, and gives each total its previous value, when asked", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({ compare: true });
    const { result } = renderHook(() =>
      useLayoutMetrics(options, { ...useMetricTree(), ...useRangeDates() }),
    );

    await waitFor(() => {
      expect(result.current.data?.total[0]?.previous).toBe(9);
    });
  });

  it("reads a metric the sort orders by without totalling it", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const options = createOptions({
      metrics: ["unique-names"],
      sort: [{ sortDirection: "ASC", sortKey: "COUNT" }],
    });
    const { result } = renderHook(() =>
      useLayoutMetrics(options, { ...useMetricTree(), ...useRangeDates() }),
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(api.requests.metrics.at(-1)?.metrics).toStrictEqual([
      "unique-names",
      "events",
    ]);
    expect(
      result.current.data?.total.map((value) => value.metric),
    ).toStrictEqual(["unique-names"]);
    expect(result.current.readMetrics).toStrictEqual([
      "unique-names",
      "events",
    ]);
  });

  it("asks for the table's days in the zone, with the metrics, and no level: the groups are read beside it", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() =>
      useLayoutMetrics(createOptions(), {
        ...useMetricTree(),
        ...useRangeDates(),
      }),
    );

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });

    expect(api.requests.metrics[0]).toStrictEqual({
      compareToPrevious: false,
      filter: {
        combinator: "AND",
        rules: [{ filterOperator: "BETWEEN", path: ["date"], values: DAYS }],
      },
      grouping: null,
      metrics: ["events"],
    });
  });

  it("covers the days from the date through the last the link names, and compares when asked", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() =>
      useLayoutMetrics(
        {
          ...createOptions({ compare: true }),
          lastDay: "2026-03-07",
        },
        { ...useMetricTree(), ...useRangeDates() },
      ),
    );

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });

    expect(api.requests.metrics[0]).toMatchObject({
      compareToPrevious: true,
      filter: {
        rules: [
          {
            filterOperator: "BETWEEN",
            path: ["date"],
            values: ["2026-03-01", "2026-03-07"],
          },
        ],
      },
    });
  });

  it("sends the filter's finished rules", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() =>
      useLayoutMetrics(
        {
          ...createOptions(),
          filter: {
            combinator: "and",
            id: "root",
            rules: [
              {
                id: "rule",
                operator: "is_any_of",
                path: ["tag:body"],
                type: "rule",
                value: ["tag-sun"],
              },
            ],
            type: "group",
          },
          grouping: [],
        },
        { ...useMetricTree(), ...useRangeDates() },
      ),
    );

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });

    expect(api.requests.metrics[0]?.filter).toStrictEqual({
      combinator: "AND",
      rules: [
        { filterOperator: "BETWEEN", path: ["date"], values: DAYS },
        {
          filterOperator: "IS_ANY_OF",
          path: ["tag:body"],
          values: ["tag-sun"],
        },
      ],
    });
  });
});
