// 🏷️ Types

import type { MetricsData } from "../../../../../components/layouts/metrics/metrics.types";
import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

/**
 * How the last settled read ended, and the read it was for.
 */
export interface SettledMetrics {
  error: Error | undefined;
  key: string;
  status: "error" | "loading" | "ready";
}

/**
 * What the metrics are of: days, filter, grouping, metrics, and comparison.
 */
export interface UseMetricsOptions {
  anchor: Date;
  compare: boolean;
  filter: EventFilterQuery | undefined;
  grouping: readonly EventGroupLevel[];
  /**
   * The last day measured, as `YYYY-MM-DD`; the anchor's whole month when absent.
   */
  lastDay?: string | undefined;
  metrics: readonly string[];
  timeZone: string;
}

/**
 * The metrics read, how the read stands, and a way to reread.
 */
export interface UseMetricsResult {
  /**
   * The last answer, kept while the next is read; absent before the first.
   */
  data: MetricsData | undefined;
  /**
   * Why the last read failed, while `status` is `error`.
   */
  error: Error | undefined;
  /**
   * Forgets the cached answer and asks the API again.
   */
  refetch: () => void;
  status: "error" | "loading" | "ready";
}
