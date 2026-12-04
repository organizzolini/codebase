import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Lists the picked metrics and what to tick in the list.
 */
export interface UseMetricSelectResult {
  /**
   * The metrics after a list click: ticked ones keep their place.
   */
  toMetricList: (
    next: readonly string[],
    previous: readonly string[],
  ) => string[];
  /**
   * What to tick in the list: the metrics.
   */
  toMetricValue: (
    metrics: readonly string[],
    branches: readonly CascaderNode[],
  ) => string[];
  // TODO: Declare what the hook returns.
}
