import type {
  MeasureFieldsFragment,
  MetricFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  MetricDirection,
  PageData,
} from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { MetricLayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type { UseLayoutMetricsOptions } from "./hooks/use-layout-metrics/use-layout-metrics.types";

// 🏷️ Types

/**
 * The loaded catalog: metrics by position and slug, and layout defaults.
 */
export interface MetricCatalog {
  bySlug: ReadonlyMap<string, MetricFieldsFragment>;
  /**
   * The slugs each metric layout opens with, in order.
   */
  defaults: Readonly<Record<MetricLayoutName, readonly string[]>>;
  measures: readonly MeasureFieldsFragment[];
  /**
   * Every metric, in the order the picker lists it.
   */
  metrics: readonly MetricFieldsFragment[];
}

/**
 * A metric's change against the previous period.
 */
export interface MetricChange {
  direction: MetricDirection;
  /**
   * The change as a percent of the previous value, one decimal; null when the previous was zero or unknown.
   */
  percent: null | number;
  /**
   * The percent as text with its sign, such as `+3.1%`; empty without one.
   */
  percentText: string;
  /**
   * The change in the metric's own units, such as `+12 events`; empty when there is no previous.
   */
  text: string;
}

/**
 * The Charts' and Totals' properties: the table's query and the toolbar's hooks.
 */
export interface MetricLayoutProperties extends UseLayoutMetricsOptions {
  className?: string;
  /**
   * Colors by group key; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Called with where the top level of groups stands, once it is read, for the notice of why nothing is listed.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  /**
   * Sets the sorts the Charts' sort buttons change; the buttons are absent without it.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
}
