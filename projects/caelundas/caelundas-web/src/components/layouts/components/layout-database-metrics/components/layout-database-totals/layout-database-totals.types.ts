import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * A card's metric and its total.
 */
export interface TotalsCardEntry {
  metric: MetricFieldsFragment;
  total: MetricValueFieldsFragment;
}
