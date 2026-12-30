import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { lastWritten } from "../../../../../../../../../testing/calendar/calendar-event-query";
import {
  createLoadedPair,
  loadMetricLayout,
  useMetricLayoutData,
} from "../../../../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useLayoutDatabaseCharts } from "./use-layout-database-charts";

import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";
import type { MetricLayoutProperties } from "../../../../layout-database-metrics.types";

/** The layout of both metrics, with the tree the load reads for it. */
async function loadOptions(
  change: Partial<MetricLayoutProperties> = {},
): ReturnType<typeof loadMetricLayout> {
  return loadMetricLayout({ loadedMetrics: createLoadedPair(), ...change });
}

describe(useLayoutDatabaseCharts, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      charts: expect.any(Array) as unknown[],
      isEmpty: false,
      readError: null,
      toggle: expect.any(Function) as () => void,
    });
  });

  it("gives a chart of bars for each metric, the top-level groups first", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.isEmpty).toBe(false);
    });

    expect(
      result.current.charts.map((chart) => chart.metric.slug),
    ).toStrictEqual(["events", "unique-names"]);
    expect(
      result.current.charts[0]?.bars.map((bar) => bar.label),
    ).toStrictEqual(["2026"]);
  });

  it("draws a bar closed, then replaces it with the subgroups read once the group is toggled", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:year-2026");
    });

    await waitFor(() => {
      expect(result.current.charts[0]?.bars.map((bar) => bar.id)).toContain(
        "/0:year-2026/1:month-2026-03",
      );
    });
  });

  it("cycles a metric's sort only when the layout can change the sorts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const onSortChange = vi.fn<SortWrite>();
    const sorted = await loadOptions({ onSortChange });
    const plain = await loadOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(sorted, useMetricLayoutData(sorted)),
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    result.current.charts[0]?.onSort?.();

    expect(lastWritten(onSortChange, [])[1]).toStrictEqual([
      expect.objectContaining({ order: "ASCENDING" }),
    ]);

    const without = renderHook(
      () => useLayoutDatabaseCharts(plain, useMetricLayoutData(plain)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(without.result.current.charts[0]?.bars).toHaveLength(1);
    });

    expect(without.result.current.charts[0]?.onSort).toBeUndefined();
  });
});
