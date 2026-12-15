import type {
  MetricFieldsFragment,
  SortDirection,
} from "../../../../../../../../graphql/generated/operations";
import type { UseGroupLevelsResult } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../../hooks/use-layout-metrics/use-layout-metrics.types";
import type { MetricLayoutProperties } from "../../../../layout-database-metrics.types";
import type {
  ChartBar,
  ChartsNoticeKind,
} from "../../layout-database-charts.types";

// 🏷️ Types

/**
 * One metric's chart: its bars, sort reading and click actions.
 */
export interface LayoutChart {
  bars: readonly ChartBar[];
  metric: MetricFieldsFragment;
  /**
   * Cycles the metric's sort; absent when the layout cannot change the sorts.
   */
  onSort: (() => void) | undefined;
  sortDirection: SortDirection | undefined;
}

/**
 * What the layout read and grouped: groups, metrics and totals.
 */
export interface UseLayoutDatabaseChartsData {
  grouped: UseLayoutMetricGroupsResult;
  levels: UseGroupLevelsResult;
  metrics: readonly string[];
  read: UseLayoutMetricsResult;
}

/**
 * The charts' metrics, sorts, groups and colors, from the layout's properties.
 */
export type UseLayoutDatabaseChartsOptions = Readonly<MetricLayoutProperties>;

/**
 * A chart per metric, or why none, and how groups open.
 */
export interface UseLayoutDatabaseChartsResult {
  charts: readonly LayoutChart[];
  error: Error | undefined;
  /**
   * Why there is no chart: loading, unreadable metrics, or no group; absent when there are charts.
   */
  notice: ChartsNoticeKind | undefined;
  /**
   * Opens a group and the one above it, so its subgroups show in its place.
   */
  open: (parent: string, id: string, color?: string) => void;
  /**
   * The error of a read of groups that failed while others are drawn; none when every read answered.
   */
  readError: Error | null;
  refetch: () => void;
  status: "error" | "loading" | "ready";
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string, color?: string) => void;
}
