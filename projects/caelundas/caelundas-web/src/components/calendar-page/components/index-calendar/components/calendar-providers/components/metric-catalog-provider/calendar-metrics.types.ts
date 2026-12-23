import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
  MetricsData,
} from "../../../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../../../query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * What metrics are chosen from: layout, link metrics, sorts.
 */
export interface ChooseMetricsOptions {
  layout: LayoutName | undefined;
  /**
   * The metric slugs the link names; the layout's defaults when absent.
   */
  linked: readonly string[] | undefined;
  /** Aborts the read with its load. */
  signal?: AbortSignal | undefined;
  sort: readonly QuerySortLevel[];
}

/**
 * The metrics shown, and those read for the sorts.
 */
export type ChosenMetrics = Pick<
  LoadedMetrics,
  "metrics" | "readMetrics" | "zeroIfEmpty"
>;

/**
 * The metrics one load read, and what it read them by.
 */
export interface LoadedMetrics {
  /**
   * The totals of the metrics shown only.
   */
  data: MetricsData;
  days: readonly [string, string];
  /**
   * Those shown.
   */
  metrics: readonly string[];
  /**
   * Those shown, and those a sort orders by.
   */
  readMetrics: readonly string[];
  /**
   * Slugs among readMetrics that read 0 over no events.
   */
  zeroIfEmpty?: readonly string[] | undefined;
}

/**
 * What the metrics are read by: metrics, days, filter, grouping, comparison.
 */
export interface ReadLayoutMetricsOptions {
  chosen: ChosenMetrics;
  /**
   * Whether the link compares; the grouping may rule it out.
   */
  compare: boolean | undefined;
  days: readonly [string, string];
  filter: EventFilterGroupInput | null;
  grouping: readonly EventGroupLevelInput[];
  /** Aborts the read with its load. */
  signal?: AbortSignal | undefined;
}
