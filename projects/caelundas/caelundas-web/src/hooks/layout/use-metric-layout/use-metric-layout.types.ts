// 🏷️ Types

import type {
  MetricGroup,
  MetricNode,
  MetricsData,
} from "../../../components/layouts/metrics/metrics.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { CalendarNavigation } from "../../../components/page/calendar-navigation-group/calendar-navigation-group.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { UseMetricsOptions } from "./hooks/use-metrics/use-metrics.types";

/**
 * The metrics' options, the sorts, and what the toolbar and range move.
 */
export interface UseMetricLayoutOptions extends UseMetricsOptions {
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  /**
   * Shows only the top-level groups until a group is opened or closed.
   */
  rootsUntilTouched?: boolean;
  sort: readonly GroupSort[] | undefined;
}

/**
 * What a layout draws: the data, its groups, how to open one.
 */
export interface UseMetricLayoutResult {
  /**
   * Every group, empty ones too, which colors are shaped from.
   */
  colorGroups: readonly MetricGroup[];
  /**
   * The metrics read, the last answer kept while the next loads; its groups are sorted.
   */
  data: MetricsData | undefined;
  error: Error | undefined;
  /**
   * The ids of the groups that are open, shared with the table.
   */
  expanded: ReadonlySet<string>;
  /**
   * Opens a group and the one above it, so its subgroups show in its place, and names it for the Group strip.
   */
  open: (parent: string, id: string, color?: string) => void;
  refetch: () => void;
  /**
   * The groups shown now, in order.
   */
  rows: readonly MetricNode[];
  status: "error" | "loading" | "ready";
  /**
   * Opens a closed group and closes an open one, by its id, naming an opened one for the Group strip.
   */
  toggle: (id: string, color?: string) => void;
}
