import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createLoadedMetrics,
  loadMetricLayout,
  useMetricLayoutData,
} from "../../../../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useLayoutDatabaseTotals } from "./use-layout-database-totals";

describe(useLayoutDatabaseTotals, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadMetricLayout();
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      cards: [expect.objectContaining({ total: expect.anything() as unknown })],
      data: createLoadedMetrics().data,
      expanded: new Set<string>(),
      groups: [expect.objectContaining({ id: "/0:year-2026" }) as unknown],
      readError: null,
      toggle: expect.any(Function) as () => void,
    });
  });

  it("pairs each total with its metric, and lists the groups with none open", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadMetricLayout();
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.cards).toHaveLength(1);
    });

    expect(result.current.cards[0]?.metric.slug).toBe("events");

    await waitFor(() => {
      expect(result.current.groups.map((group) => group.id)).toStrictEqual([
        "/0:year-2026",
      ]);
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens a group by its id", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = await loadMetricLayout();
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useMetricLayoutData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:year-2026");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:year-2026"]);

    await waitFor(() => {
      expect(result.current.groups[0]?.children?.length).toBeGreaterThan(0);
    });
  });
});
