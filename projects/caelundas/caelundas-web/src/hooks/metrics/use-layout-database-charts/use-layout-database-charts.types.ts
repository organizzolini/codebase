import type { ChartBar } from "../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricLayoutProperties } from "../../../components/layouts/layout-database-metrics/metrics-layout.types";
import type { LoadedMetrics } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-metrics.types";
import type {
  MetricFieldsFragment,
  SortDirection,
} from "../../../graphql/generated/operations";
import type { UseGroupLevelsResult } from "../../query-data/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";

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
  levels: Pick<UseGroupLevelsResult, "error">;
  read: LoadedMetrics;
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
  /**
   * Whether no group was read, so there is no chart.
   */
  isEmpty: boolean;
  /**
   * Opens a group and the one above it, so its subgroups show in its place.
   */
  open: (parent: string, id: string, color?: string) => void;
  /**
   * The error of a read of groups that failed while others are drawn; none when every read answered.
   */
  readError: Error | null;
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string, color?: string) => void;
}
