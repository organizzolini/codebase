import type { UseLayoutGroupExpansionResult } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseMetricTreeResult } from "../../../use-metric-tree/use-metric-tree.types";

// 🏷️ Types

/**
 * The groups' describer, their shared state, and the roots-only flag.
 */
export interface UseMetricExpansionOptions {
  describeMetricGroups: UseMetricTreeResult["describeMetricGroups"];
  groupExpansion: UseLayoutGroupExpansionResult;
  rootsUntilTouched: boolean;
}

/**
 * The open groups, and how to open or close one.
 */
export interface UseMetricExpansionResult {
  /**
   * The ids of the groups open as the layout shows them.
   */
  expanded: ReadonlySet<string>;
  /**
   * Opens a group and the one above it, so its subgroups show in its place, and names it for the Group strip.
   */
  open: (parent: string, id: string, color?: string) => void;
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string, color?: string) => void;
}
