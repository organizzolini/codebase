import type { MetricDescriptor, MetricValue } from "../metrics/metrics.types";

// 🏷️ Types

/**
 * A card's metric and its total.
 */
export interface TotalsCardEntry {
  metric: MetricDescriptor;
  total: MetricValue;
}
