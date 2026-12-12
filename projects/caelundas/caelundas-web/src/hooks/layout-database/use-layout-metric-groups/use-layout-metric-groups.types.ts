import type {
  MetricGroup,
  MetricNode,
  MetricsData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * The sorts, and whether to show only the top-level groups until a group is opened or closed.
 */
export interface UseLayoutMetricGroupsOptions {
  /**
   * Shows only the top-level groups until a group is opened or closed.
   */
  rootsUntilTouched?: boolean;
  sort: readonly QuerySortLevel[] | undefined;
}

/**
 * The groups of the metrics, sorted, which are open, and the ones shown now.
 */
export interface UseLayoutMetricGroupsResult {
  /**
   * Every group, empty ones too, which colors are shaped from.
   */
  colorGroups: readonly MetricGroup[];
  /**
   * The metrics with every level of groups sorted; absent before the first read.
   */
  data: MetricsData | undefined;
  /**
   * The ids of the groups that are open, shared with the table.
   */
  expanded: ReadonlySet<string>;
  /**
   * Opens a group and the one above it, so its subgroups show in its place, and names it for the Group strip.
   */
  open: (parent: string, id: string, color?: string) => void;
  /**
   * The groups shown now, in order.
   */
  rows: readonly MetricNode[];
  /**
   * Opens a closed group and closes an open one, by its id, naming an opened one for the Group strip.
   */
  toggle: (id: string, color?: string) => void;
}
