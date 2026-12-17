import type { MetricsData } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { SettledMetrics } from "./use-metrics.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Metric reads kept, by their input, so stepping back reads nothing twice.
 */
export const METRICS_CACHE = new Map<string, Promise<MetricsData>>();

/**
 * Enough recent reads to step through a few windows and back.
 */
export const CACHED_METRIC_READS = 24;

/**
 * Nothing read yet.
 */
export const NOTHING_SETTLED: SettledMetrics = {
  error: undefined,
  key: "",
  status: "loading",
};
