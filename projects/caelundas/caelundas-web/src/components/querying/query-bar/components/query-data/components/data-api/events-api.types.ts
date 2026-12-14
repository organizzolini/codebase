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
 * What each group counts or measures beyond its events: the API's extras.
 */
export type GroupExtras = EventGroupExtrasInput;

/**
 * One group as the API answered it: the next level its depth opened, when it did.
 */
export type GroupNodeAnswered = GroupPageNodeFieldsFragment & {
  childPage?: GroupPageAnswered | null;
};

/**
 * One group of a level as the API answered it; the next level is its own page.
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
 * One page of a level as the API answered it, with the levels its groups opened into.
 */
export interface GroupPageAnswered {
  nodes: GroupNodeAnswered[];
  pageInfo: PageInfoFieldsFragment;
  parent: null | string;
  totalCount: number;
}

/**
 * One page of a level: the groups beneath a parent, the empty id at the top.
 */
export interface GroupPageRead {
  nodes: GroupNodeRead[];
  page: PageData;
  parent: string;
}

/**
 * What a read of group pages asks beyond the query: how deep to open, what to count, the page, and the parents.
 */
export interface GroupPagesOptions {
  depth: number;
  extras?: GroupExtras | undefined;
  page: PageQuery;
  parents: readonly string[];
}

/**
 * A group the tree holds: `children` is null until its level is loaded, and empty when it has none.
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
