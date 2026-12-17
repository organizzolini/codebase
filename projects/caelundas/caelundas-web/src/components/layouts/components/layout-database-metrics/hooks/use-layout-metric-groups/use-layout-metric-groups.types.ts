import type {
  MetricGroup,
  MetricNode,
} from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { UseLayoutOpenResult } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * The open groups and the sorts.
 */
export interface UseLayoutMetricGroupsOptions {
  /**
   * The open groups, shared with the other layouts.
   */
  open: Pick<UseLayoutOpenResult, "dispatch" | "state">;
  sort: readonly QuerySortLevel[] | undefined;
}

/**
 * The groups as a sorted tree, which are open, and those shown.
 */
export interface UseLayoutMetricGroupsResult {
  /**
   * The ids of the groups that are open, shared with the table.
   */
  expanded: ReadonlySet<string>;
  /**
   * The groups loaded, every level sorted, which colors are shaped from.
   */
  groups: readonly MetricGroup[];
  /**
   * Whether any groups were read, now or before the query changed.
   */
  hasLoaded: boolean;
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
