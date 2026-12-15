import type {
  EventFilterGroupInput,
  EventGroupExtrasInput,
  EventGroupingInput,
  EventSelectionInput,
  GroupPageNodeFieldsFragment,
  MetricGroupFieldsFragment,
  MetricValueFieldsFragment,
  PageInfoFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { CalendarEventRecord } from "../data-loader/calendar-records.types";

// 🏷️ Types

/**
 * One page answered: events and place.
 */
export interface EventPageRead {
  events: CalendarEventRecord[];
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
 * What each group counts or measures beyond its events: the API's extras.
 */
export type GroupExtras = EventGroupExtrasInput;

/**
 * One group as the API answered, with the next level when opened.
 */
export type GroupNodeAnswered = GroupPageNodeFieldsFragment & {
  childPage?: GroupPageAnswered | null;
};

/**
 * One group of a level as the API answered.
 */
export interface GroupNodeRead {
  columnCounts?: readonly number[];
  count: number;
  dayCounts?: NonNullable<GroupPageNodeFieldsFragment["dayCounts"]>;
  /** Its first page of events, when the depth reached it and it has no children. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews?: NonNullable<GroupPageNodeFieldsFragment["previews"]>;
  values?: NonNullable<GroupPageNodeFieldsFragment["values"]>;
}

/**
 * One page of a level as the API answered.
 */
export interface GroupPageAnswered {
  nodes: GroupNodeAnswered[];
  pageInfo: PageInfoFieldsFragment;
  parent: null | string;
  totalCount: number;
}

/**
 * One page of a level: the groups beneath a parent.
 */
export interface GroupPageRead {
  nodes: GroupNodeRead[];
  page: PageData;
  parent: string;
}

/**
 * What a group-pages read asks beyond the query.
 */
export interface GroupPagesOptions {
  /** Levels to open beneath each parent. */
  depth: number;
  /** What else to count or preview in each group. */
  extras?: GroupExtras | undefined;
  /** The page of each level to read. */
  page: PageQuery;
  /** The parents to read; none reads the top level. */
  parents: readonly string[];
}

/**
 * A tree group: `children` is null until loaded.
 */
export interface LoadedGroup {
  children: LoadedGroup[] | null;
  columnCounts?: readonly number[];
  count: number;
  dayCounts?: NonNullable<GroupPageNodeFieldsFragment["dayCounts"]>;
  /** Its first page of events once read; null before. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews?: NonNullable<GroupPageNodeFieldsFragment["previews"]>;
  values?: NonNullable<GroupPageNodeFieldsFragment["values"]>;
}

/**
 * Which way a metric moved against the previous period.
 */
export type MetricDirection = "down" | "flat" | "up";

/**
 * A metrics tree group: values, loaded subgroups and child-tag previews.
 */
export type MetricGroup = MetricGroupFieldsFragment & {
  /** The subgroups loaded beneath it; none until its level is. */
  children?: readonly MetricGroup[];
  /** Whether it has subgroups to open into, loaded or not. */
  hasChildren?: boolean;
  /** The child tags its events carry, each measured. */
  previews?: readonly MetricGroup[];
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
 * Where a page sits among the pages, and the total rows.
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
