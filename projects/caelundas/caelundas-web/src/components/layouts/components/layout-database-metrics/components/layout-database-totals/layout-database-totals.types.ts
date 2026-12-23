import type { MetricFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { MetricValue } from "../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * A card's metric and its total.
 */
export interface TotalsCardEntry {
  metric: MetricFieldsFragment;
  total: MetricValue;
}
