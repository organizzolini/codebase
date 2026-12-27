import type {
  QueryAttribute,
  QueryFilterRule,
} from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-filter-rules */
export interface UseFilterRulesResult {
  toChangedRules: (
    rules: readonly QueryFilterRule[],
    toggled: readonly string[],
    attributes: readonly QueryAttribute[],
  ) => QueryFilterRule[];
  toFilterLimit: (maximum: number | undefined) => FilterFacetContext["toLimit"];
  toToggledRules: (
    rules: readonly QueryFilterRule[],
    index: number,
    slugs: readonly string[],
  ) => QueryFilterRule[];
}
