import type { FilterGroup } from "../../../../../../gallery-controls.types";

// 🏷️ Types

/**
 * Counts the finished rules in a filter tree.
 */
export interface UseRuleCountResult {
  /**
   * Counts the rules in a tree, however deeply nested.
   */
  countRules: (group: FilterGroup) => number;
  // TODO: Declare what the hook returns.
}
