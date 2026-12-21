import type { LoadedMetrics } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";

/**
 * The metrics a load read for the events metric over March 2026, as the mocked API answers; any part can change.
 */
export function createLoadedMetrics(
  change: Partial<LoadedMetrics> = {},
): LoadedMetrics {
  return {
    data: {
      timezone: "America/New_York",
      total: [{ metric: "events", previous: null, value: 10 }],
    },
    days: ["2026-03-01", "2026-03-31"],
    metrics: ["events"],
    readMetrics: ["events"],
    ...change,
  };
}
