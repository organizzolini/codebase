import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSelectionInput,
  MetricGroupFieldsFragment,
  MetricValueFieldsFragment,
  PageInfoFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../data-loader/calendar-records.types";

// 🏷️ Types

/**
 * One page answered: events, groups in order, and place.
 */
export interface EventPageRead {
  events: CalendarEventRecord[];
  groupOrder: GroupOrder[];
  page: PageData;
}

/**
 * Events read: the days, plus a filter, grouping, selection and sort.
 */
export interface EventsReadQuery {
  days: readonly [string, string];
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
  sort?: null | QuerySortLevel[] | undefined;
}

/**
 * Which way a metric moved against the previous period.
 */
export type MetricDirection = "down" | "flat" | "up";

/**
 * A group of the metrics tree: its values and its subgroups.
 */
export type MetricGroup = MetricGroupFieldsFragment & {
  children?: readonly MetricGroup[];
};

/**
 * A group the tree shows now: one no open group replaces.
 */
export interface MetricNode {
  /**
   * The groups above it, outermost first, all open.
   */
  ancestors: readonly MetricGroup[];
  group: MetricGroup;
  /**
   * Whether it has subgroups it could open into.
   */
  isExpandable: boolean;
}

/**
 * The metrics of the whole set and of each group.
 */
export interface MetricsData {
  groups: readonly MetricGroup[];
  timezone: string;
  total: readonly MetricValueFieldsFragment[];
}

/**
 * Where a page sits: its place, row limit and page count, and the total rows.
 */
export type PageData = PageInfoFieldsFragment & { total: number };

/**
 * A page's place from 1 and row limit; `flat` counts events.
 */
export interface PageQuery {
  flat?: boolean;
  limit: number;
  page: number;
}
