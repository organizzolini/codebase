import type { MetricCatalog } from "../../../../../components/layouts/metrics/metrics.types";
import type { LayoutName } from "../../../../layout/use-layout-parameters/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout whose metrics the link lists.
 */
export interface UseMetricSelectStripProperties {
  layout?: LayoutName | undefined;
}

/**
 * The metrics measured, the choices, and the handlers that write the link.
 */
export interface UseMetricSelectStripResult {
  catalog: MetricCatalog;
  /**
   * The branches of the list that open at first.
   */
  expanded: string[];
  /**
   * Moves the metric at an index one place along the order.
   */
  handleMove: (index: number, step: -1 | 1) => void;
  /**
   * Keeps the one metric and drops the rest.
   */
  handleOnly: (metric: string) => void;
  /**
   * Writes the metrics a click on the list leaves ticked; one always stays.
   */
  handlePick: (next: readonly string[]) => void;
  /**
   * Drops the metric at an index.
   */
  handleRemove: (index: number) => void;
  items: CascaderNode[];
  metrics: readonly string[];
  /**
   * What to tick in the list: the metrics and the branches they fill.
   */
  value: string[];
}
