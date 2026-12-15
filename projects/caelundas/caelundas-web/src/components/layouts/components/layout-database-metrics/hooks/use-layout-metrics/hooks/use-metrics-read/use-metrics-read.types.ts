import type { UseLayoutMetricsOptions } from "../../use-layout-metrics.types";

// 🏷️ Types

/**
 * What is read from: the days and the metrics, and the sorts.
 */
export type UseMetricsReadOptions = Pick<
  UseLayoutMetricsOptions,
  "anchor" | "lastDay" | "metrics" | "sort"
>;

/**
 * The first and last day to read, and the metrics.
 */
export interface UseMetricsReadResult {
  days: [string, string];
  metrics: string[];
}
