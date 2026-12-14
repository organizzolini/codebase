import type {
  ChartBar,
  ChartBarOptions,
  ChartPaint,
  ChartSegment,
  ChartsNoticeKind,
} from "../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type {
  MetricGroup,
  MetricNode,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  MetricFieldsFragment,
  SortDirection,
} from "../../../graphql/generated/operations";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../use-layout-metrics/use-layout-metrics.types";

// 🏷️ Types

/**
 * What charts gives.
 */
export interface UseChartsResult {
  /**
   * The bars of one metric's chart, a bar for each group.
   */
  buildChartBars: (
    rows: readonly MetricNode[],
    metric: Readonly<MetricFieldsFragment>,
    options: Readonly<ChartBarOptions>,
  ) => ChartBar[];
  /**
   * Colors every group by its id: a tag's own color.
   */
  colorMetricGroups: (
    groups: readonly MetricGroup[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
  /**
   * The sorts after a click on a metric's sort button: appended.
   */
  cycleMetricSort: (
    sorts: readonly QuerySortLevel[] | undefined,
    metric: string,
  ) => QuerySortLevel[] | undefined;
  /**
   * The piece at a position of a bar; none.
   */
  findChartSegment: (
    bar: ChartBar,
    position?: number,
  ) => ChartSegment | undefined;
  /**
   * Why there is no chart to draw: a failed read, metrics.
   */
  findChartsNotice: (
    layout: Pick<UseLayoutMetricGroupsResult, "rows"> &
      Pick<UseLayoutMetricsResult, "status"> & {
        /** Whether the first read of every group and total has answered. */
        isLoaded: boolean;
      },
  ) => ChartsNoticeKind | undefined;
  /**
   * The way a metric's sort orders the groups; none.
   */
  findMetricSortDirection: (
    sorts: readonly QuerySortLevel[] | undefined,
    metric: string,
  ) => SortDirection | undefined;
  /**
   * How the previous period's bar is painted: muted, or black.
   */
  findPreviousPaint: (plain: boolean) => ChartPaint;
  /**
   * How a piece of a bar is painted: its color, else.
   */
  findSeriesPaint: (color: string | undefined, plain: boolean) => ChartPaint;
  /**
   * Whether no bar nor piece has a color, as when colors.
   */
  isMonochrome: (bars: readonly ChartBar[]) => boolean;
  /**
   * The first rows of a tooltip's list, the previous period's among.
   */
  limitTooltipRows: <Row extends { name?: unknown }>(
    rows: readonly Row[] | undefined,
  ) => { hidden: number; shown: Row[] };
  /**
   * A chart's stacked series, one per stack position, so they stay.
   */
  listChartSeries: (bars: readonly ChartBar[]) => number[];
  /**
   * A group's label cut to fit under its column.
   */
  truncateChartLabel: (label?: string) => string;
}
