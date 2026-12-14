import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../testing/calendar/calendar-api";
import { MetricCatalogFixture } from "../../../../../../testing/metrics/metric-catalog";

import { useMetricRead } from "./use-metric-read";

describe(useMetricRead, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      compare: false,
      filter: undefined,
      grouping: [{ field: "year" }],
      metrics: ["events"],
      onNavigationChange: vi.fn<() => void>(),
      sort: undefined,
      timeZone: "America/New_York",
    };
    const { result } = renderHook(() => useMetricRead(options), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current).toStrictEqual({
      open: expect.objectContaining({ state: expect.anything() }) as unknown,
      query: expect.objectContaining({
        disabled: false,
        extras: { compareToPrevious: false, metrics: ["events"] },
        grouping: { levels: [{ field: "year" }] },
      }) as unknown,
      read: expect.objectContaining({ status: "loading" }) as unknown,
    });

    await waitFor(() => {
      expect(result.current.read.status).toBe("ready");
    });
  });
});
