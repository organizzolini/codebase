import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";

import { useMetrics } from "./use-metrics";
import { CACHED_METRIC_READS } from "./use-metrics.constants";

import type { MetricsInput } from "../../../../../../../../graphql/generated/operations";

const DAYS = ["2026-03-01", "2026-03-31"];

const INPUT: MetricsInput = {
  compareToPrevious: false,
  filter: {
    combinator: "AND",
    rules: [{ filterOperator: "BETWEEN", path: ["date"], values: DAYS }],
  },
  grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
  metrics: ["events"],
};

describe(useMetrics, () => {
  it("returns the same refetch across a rerender", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { rerender, result } = renderHook(() => useMetrics(INPUT));
    const { refetch } = result.current;

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    rerender();

    expect(result.current.refetch).toBe(refetch);
  });

  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { result } = renderHook(() => useMetrics(INPUT));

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

    const { result } = renderHook(() => useMetrics(INPUT));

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

  it("asks the API for the input it was given", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const { result } = renderHook(() => useMetrics(INPUT));

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(api.requests.metrics).toStrictEqual([INPUT]);
  });

  it("keeps the last answer on screen while the next loads", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { rerender, result } = renderHook(
      (input: MetricsInput) => useMetrics(input),
      {
        initialProps: INPUT,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    const first = result.current.data;

    rerender({ ...INPUT, compareToPrevious: true });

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
      (input: MetricsInput) => useMetrics(input),
      {
        initialProps: INPUT,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    rerender({ ...INPUT, grouping: [...(INPUT.grouping ?? [])] });

    expect(result.current.status).toBe("ready");
    expect(api.requests.metrics).toHaveLength(1);
  });

  it("reports a failure, keeping what it had, and reads again on refetch", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const { rerender, result } = renderHook(
      (input: MetricsInput) => useMetrics(input),
      {
        initialProps: INPUT,
      },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    const first = result.current.data;

    api.fail("The API is down");
    rerender({ ...INPUT, compareToPrevious: true });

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
    const { result, unmount } = renderHook(() => useMetrics(INPUT));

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
      useMetrics({ ...INPUT, compareToPrevious: true }),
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
    const through = (day: number): MetricsInput => ({
      ...INPUT,
      filter: {
        combinator: "AND",
        rules: [
          {
            filterOperator: "BETWEEN",
            path: ["date"],
            values: ["2025-03-01", `2025-03-${String(day).padStart(2, "0")}`],
          },
        ],
      },
    });
    const { rerender } = renderHook(
      (input: MetricsInput) => useMetrics(input),
      { initialProps: through(1) },
    );

    for (let day = 2; day <= CACHED_METRIC_READS + 1; day += 1) {
      rerender(through(day));
    }

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 1);
    });

    rerender(through(CACHED_METRIC_READS + 1));

    expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 1);

    rerender(through(1));

    await waitFor(() => {
      expect(api.requests.metrics).toHaveLength(CACHED_METRIC_READS + 2);
    });
  });
});
