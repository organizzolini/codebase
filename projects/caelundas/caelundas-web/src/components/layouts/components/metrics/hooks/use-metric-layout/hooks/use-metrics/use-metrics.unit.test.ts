import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api";

import { useMetrics } from "./use-metrics";
import { CACHED_METRIC_READS } from "./use-metrics.constants";

import type { UseMetricsOptions } from "./use-metrics.types";

const OPTIONS: UseMetricsOptions = {
  anchor: new Date("2026-03-01T12:00:00.000Z"),
  compare: false,
  filter: undefined,
  grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
  metrics: ["events"],
  timeZone: "America/New_York",
};

const DAYS = ["2026-03-01", "2026-03-31"];

describe(useMetrics, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { result } = renderHook(() => useMetrics(OPTIONS));

    expect(result.current).toStrictEqual({
      data: undefined,
      error: undefined,
      refetch: expect.any(Function) as () => void,
      status: "loading",
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });
  });

  it("loads, then answers the metrics of the days", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { result } = renderHook(() => useMetrics(OPTIONS));

    expect(result.current.status).toBe("loading");
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.data?.total).toStrictEqual([
      { metric: "events", previous: null, value: 10 },
    ]);
    expect(result.current.data?.groups.map((group) => group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta",
    ]);
  });

  it("asks for the table's days in the zone, with the metrics and every level", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() => useMetrics(OPTIONS));

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });

    expect(api.requests.metrics[0]).toStrictEqual({
      compareToPrevious: false,
      filter: {
        combinator: "AND",
        rules: [{ filterOperator: "BETWEEN", path: ["date"], values: DAYS }],
      },
      grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
      metrics: ["events"],
    });
  });

  it("covers the days from the date through the last the link names, and compares when asked", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() =>
      useMetrics({ ...OPTIONS, compare: true, lastDay: "2026-03-07" }),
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

  it("sends the filter's finished rules, and no grouping as none", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    renderHook(() =>
      useMetrics({
        ...OPTIONS,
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
      }),
    );

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });

    expect(api.requests.metrics[0]?.grouping).toBeNull();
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

  it("keeps the last answer on screen while the next loads", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { rerender, result } = renderHook(
      (options: UseMetricsOptions) => useMetrics(options),
      {
        initialProps: OPTIONS,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    const first = result.current.data;

    rerender({ ...OPTIONS, compare: true });

    expect(result.current.status).toBe("loading");
    expect(result.current.data).toBe(first);

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.data?.total[0]?.previous).toBe(9);
  });

  it("reads once for options that are the same by value", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const { rerender, result } = renderHook(
      (options: UseMetricsOptions) => useMetrics(options),
      {
        initialProps: OPTIONS,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    rerender({ ...OPTIONS, grouping: [...OPTIONS.grouping] });

    expect(result.current.status).toBe("ready");
    expect(api.requests.metrics).toHaveLength(1);
  });

  it("reports a failure, keeping what it had, and reads again on refetch", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const { rerender, result } = renderHook(
      (options: UseMetricsOptions) => useMetrics(options),
      {
        initialProps: OPTIONS,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    const first = result.current.data;

    api.fail("The API is down");
    rerender({ ...OPTIONS, compare: true });

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error?.message).toBe("The API is down");
    expect(result.current.data).toBe(first);

    api.recover();
    act(() => {
      result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.error).toBeUndefined();
    expect(result.current.data?.total[0]?.previous).toBe(9);
  });

  it("ignores an answer that arrives after it was left", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const { result, unmount } = renderHook(() => useMetrics(OPTIONS));

    unmount();

    // The read finishes with nothing left to show it.
    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.status).toBe("loading");
  });

  it("ignores a failure that arrives after it was left", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();

    api.fail("The API is down");

    const { result, unmount } = renderHook(() =>
      useMetrics({ ...OPTIONS, lastDay: "2026-03-09" }),
    );

    unmount();

    // The read fails with nothing left to show it.
    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(1);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.status).toBe("loading");
    expect(result.current.error).toBeUndefined();
  });

  it("keeps only the most recent reads, so stepping back past them asks again", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const anchor = new Date("2025-03-01T12:00:00.000Z");
    const lastDay = (day: number): string =>
      `2025-03-${String(day).padStart(2, "0")}`;
    const { rerender } = renderHook(
      (options: UseMetricsOptions) => useMetrics(options),
      { initialProps: { ...OPTIONS, anchor, lastDay: lastDay(1) } },
    );

    for (let day = 2; day <= CACHED_METRIC_READS + 1; day += 1) {
      rerender({ ...OPTIONS, anchor, lastDay: lastDay(day) });
    }

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 1);
    });

    rerender({ ...OPTIONS, anchor, lastDay: lastDay(CACHED_METRIC_READS + 1) });

    expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 1);

    rerender({ ...OPTIONS, anchor, lastDay: lastDay(1) });

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 2);
    });
  });
});
