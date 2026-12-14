import {
  DEFAULT_FILL,
  LABEL_LENGTH,
  MONOCHROME_FILL,
  MONOCHROME_STROKE,
  PERCENT_SCALE,
  PREVIOUS_SERIES,
  TOOLTIP_ROWS,
} from "../../../components/layouts/layout-database-charts/layout-database-charts.constants";
import { useMetricValues } from "../use-metric-values/use-metric-values";

import { useChartColors } from "./hooks/use-chart-colors/use-chart-colors";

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
import type { UseChartsResult } from "./use-charts.types";

// 🧩 Hook

/**
 * Builds each chart's bars, series, paint and notice, and cycles its metric sort.
 */
export function useCharts(): UseChartsResult {
  // 🪝 Hooks
  const { colorMetricGroups } = useChartColors();
  const { findMetricValue, formatMetricChange } = useMetricValues();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The bars of one metric's chart, a bar for each group shown, stacked by subgroups where the metric adds up.
   */
  function buildChartBars(
    rows: readonly MetricNode[],
    metric: Readonly<MetricFieldsFragment>,
    options: Readonly<ChartBarOptions>,
  ): ChartBar[] {
    const whole = findWhole(rows, metric);

    const bars: ChartBar[] = [];

    for (const node of rows) {
      const { value, ...found } = readGroupValue(node.group, metric.slug);
      const previous = options.compare ? found.previous : null;
      const text = options.format(metric, value);

      bars.push({
        ariaLabel: `${node.group.label}: ${text}`,
        change:
          previous === null
            ? undefined
            : formatMetricChange(metric, value, previous),
        color: options.colors?.get(node.group.id),
        id: node.group.id,
        isExpandable: node.isExpandable,
        label: node.group.label,
        previous,
        previousText: previous === null ? "" : options.format(metric, previous),
        segments: toSegments(node, metric, { options, whole }),
        target: node.isExpandable ? node.group.id : node.ancestors.at(-1)?.id,
        text,
      });
    }

    return bars;
  }

  /**
   * The whole the shares are taken of: the sum of the groups' values where the metric adds up, else none.
   */
  function findWhole(
    rows: readonly MetricNode[],
    metric: Readonly<MetricFieldsFragment>,
  ): number {
    let sum = 0;

    for (const { group } of rows) {
      sum += readGroupValue(group, metric.slug).value ?? 0;
    }

    return metric.additive ? sum : 0;
  }

  /**
   * A group's number for a metric, and the previous period's.
   */
  function readGroupValue(
    group: MetricGroup,
    slug: string,
  ): { previous: null | number; value: null | number } {
    const found = findMetricValue(group.values, slug);

    return { previous: found?.previous ?? null, value: found?.value ?? null };
  }

  /**
   * The pieces a group's bar is drawn from, each in its color with its share of every bar shown.
   */
  function toSegments(
    node: MetricNode,
    metric: Readonly<MetricFieldsFragment>,
    context: Readonly<{ options: ChartBarOptions; whole: number }>,
  ): ChartSegment[] {
    const { options, whole } = context;
    const segments: ChartSegment[] = [];

    // A loop rather than a map, and no helper, keeps the call stack shallow.
    for (const part of listParts(node, metric)) {
      const value = findMetricValue(part.values, metric.slug)?.value ?? null;
      const amount = value ?? 0;

      segments.push({
        color: options.colors?.get(part.id),
        id: part.id,
        isExpandable: part.children !== undefined && part.children.length > 0,
        label: part.label,
        share: whole === 0 ? "" : formatShare(amount / whole),
        text: options.format(metric, value),
        value: amount,
      });
    }

    return segments;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartSegment,
    findChartsNotice,
    findMetricSortDirection,
    findPreviousPaint,
    findSeriesPaint,
    isMonochrome,
    limitTooltipRows,
    listChartSeries,
    truncateChartLabel,
  };
}

// 🔏 Private Functions

/**
 * The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
 */
function cycleMetricSort(
  sorts: readonly QuerySortLevel[] | undefined,
  metric: string,
): QuerySortLevel[] | undefined {
  const current = sorts ?? [];
  const direction = findMetricSortDirection(sorts, metric);

  if (direction === undefined) {
    return [...current, { metric, sortDirection: "ASC", sortKey: "METRIC" }];
  }

  const next =
    direction === "ASC"
      ? current.map((sort) =>
          isMetricSort(sort, metric)
            ? { ...sort, sortDirection: "DESC" as const }
            : sort,
        )
      : current.filter((sort) => !isMetricSort(sort, metric));

  return next.length === 0 ? undefined : next;
}

/**
 * The piece at a position of a bar; none where the bar has fewer.
 */
function findChartSegment(
  bar: ChartBar,
  position?: number,
): ChartSegment | undefined {
  return position === undefined ? undefined : bar.segments[position];
}

/**
 * Why there is no chart to draw: a failed read, metrics not read yet, or no group; nothing when there is one.
 */
function findChartsNotice(
  layout: Pick<UseLayoutMetricGroupsResult, "rows"> &
    Pick<UseLayoutMetricsResult, "status"> & { isLoaded: boolean },
): ChartsNoticeKind | undefined {
  if (layout.status === "error") {
    return "error";
  }

  if (!layout.isLoaded) {
    return "loading";
  }

  return layout.rows.length === 0 ? "empty" : undefined;
}

/**
 * The way a metric's sort orders the groups; none when no sort is by it.
 */
function findMetricSortDirection(
  sorts: readonly QuerySortLevel[] | undefined,
  metric: string,
): SortDirection | undefined {
  const found = sorts?.find((sort) => isMetricSort(sort, metric));

  return found === undefined ? undefined : (found.sortDirection ?? "ASC");
}

/**
 * How the previous period's bar is painted: muted, or black with a white border when colors are off.
 */
function findPreviousPaint(plain: boolean): ChartPaint {
  return plain
    ? { fill: MONOCHROME_FILL, fillOpacity: 0.4, stroke: MONOCHROME_STROKE }
    : {
        fill: "var(--muted-foreground)",
        fillOpacity: 0.25,
        stroke: "var(--muted-foreground)",
      };
}

/**
 * How a piece of a bar is painted: its color, else the default; black with a white border when colors are off.
 */
function findSeriesPaint(
  color: string | undefined,
  plain: boolean,
): ChartPaint {
  return plain
    ? { fill: MONOCHROME_FILL, stroke: MONOCHROME_STROKE }
    : { fill: color ?? DEFAULT_FILL };
}

/**
 * A ratio as a whole percent, such as `40%`.
 */
function formatShare(ratio: number): string {
  return `${String(Math.round(ratio * PERCENT_SCALE))}%`;
}

/**
 * Whether a sort orders the groups by a metric.
 */
function isMetricSort(sort: QuerySortLevel, metric: string): boolean {
  return sort.sortKey === "METRIC" && sort.metric === metric;
}

/**
 * Whether no bar nor piece has a color, as when colors are off, so they are drawn black with white borders.
 */
function isMonochrome(bars: readonly ChartBar[]): boolean {
  return bars.every(
    (bar) =>
      bar.color === undefined &&
      bar.segments.every((segment) => segment.color === undefined),
  );
}

/**
 * The first rows of a tooltip's list, the previous period's among them, and how many were left out.
 */
function limitTooltipRows<Row extends { name?: unknown }>(
  rows: readonly Row[] | undefined,
): { hidden: number; shown: Row[] } {
  const all = rows ?? [];
  const shown = all.filter(
    (row, index) => row.name === PREVIOUS_SERIES || index < TOOLTIP_ROWS,
  );

  return { hidden: all.length - shown.length, shown };
}

/**
 * A chart's stacked series, one per stack position, so they stay few however many groups show.
 */
function listChartSeries(bars: readonly ChartBar[]): number[] {
  let count = 0;

  for (const bar of bars) {
    count = Math.max(count, bar.segments.length);
  }

  return Array.from({ length: count }, (_value, position) => position);
}

/**
 * What a group's bar is drawn from: the child tags it previews for a metric that adds up, else the group whole.
 */
function listParts(
  node: MetricNode,
  metric: Readonly<MetricFieldsFragment>,
): readonly MetricGroup[] {
  const previews = node.group.previews ?? [];

  return previews.length > 0 && metric.additive ? previews : [node.group];
}

/**
 * A group's label cut to fit under its column, with an ellipsis when it was cut.
 */
function truncateChartLabel(label = ""): string {
  return label.length > LABEL_LENGTH
    ? `${label.slice(0, LABEL_LENGTH - 1)}…`
    : label;
}
