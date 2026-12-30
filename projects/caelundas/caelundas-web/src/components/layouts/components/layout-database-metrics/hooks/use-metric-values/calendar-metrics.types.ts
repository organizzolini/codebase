import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type {
  FacetsGrouping,
  MetricsData,
} from "../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What metrics are chosen from: layout, link selection, sorts.
 */
export interface ChooseMetricsOptions {
  layout: LayoutName | undefined;
  /**
   * The link's selection, naming metrics; the layout's defaults when none.
   */
  selecting: CalendarSearch["selecting"];
  sort: readonly SortingFacetInput[];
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
  filter: null | QueryFilterNode;
  grouping: FacetsGrouping;
  /** Aborts the read with its load. */
  signal?: AbortSignal | undefined;
}
