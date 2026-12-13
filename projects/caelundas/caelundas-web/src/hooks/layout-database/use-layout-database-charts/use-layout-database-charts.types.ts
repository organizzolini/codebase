import type {
  ChartBar,
  ChartsNoticeKind,
} from "../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricLayoutProperties } from "../../../components/layouts/layout-database-metrics/metrics-layout.types";
import type {
  MetricFieldsFragment,
  SortDirection,
} from "../../../graphql/generated/operations";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../use-layout-metrics/use-layout-metrics.types";
import type { UseChartPartsResult } from "./hooks/use-chart-parts/use-chart-parts.types";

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
 * The layout's properties, its charted metrics, and what it read and grouped.
 */
export interface UseLayoutDatabaseChartsOptions extends Readonly<MetricLayoutProperties> {
  groups: UseLayoutMetricGroupsResult;
  /**
   * The metrics charted: the layout's own, less those that cannot be.
   */
  metrics: readonly string[];
  parts: UseChartPartsResult;
  read: UseLayoutMetricsResult;
}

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
  refetch: () => void;
  status: "error" | "loading" | "ready";
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string, color?: string) => void;
}
