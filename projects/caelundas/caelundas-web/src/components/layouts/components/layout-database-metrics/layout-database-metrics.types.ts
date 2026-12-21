import type {
  MeasureFieldsFragment,
  MetricFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  EventGroupLevelInput,
  MetricDirection,
} from "../../../calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { MetricLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type { ToolbarNavigation } from "../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";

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
 * Days, grouping, comparison, sorts, loaded metrics, and toolbar actions.
 */
export interface MetricLayoutOptions {
  anchor: Date;
  compare: boolean;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The last day measured, as `YYYY-MM-DD`; the anchor's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * What the load read.
   */
  loadedMetrics: LoadedMetrics;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  sort: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * The Charts' and Totals' properties: the table's query and the toolbar's hooks.
 */
export interface MetricLayoutProperties extends MetricLayoutOptions {
  className?: string;
  /**
   * Colors by group key; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Sets the sorts the Charts' sort buttons change; the buttons are absent without it.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The groups the load read for the grouped layout; none before it lands, and without a grouping.
   */
  tree: GroupTree | null;
}
