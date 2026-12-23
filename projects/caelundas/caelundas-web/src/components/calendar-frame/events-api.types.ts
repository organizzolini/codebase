import type {
  CalendarEventsQueryVariables,
  EventFilterCombinator,
  EventTagFieldsFragment,
  FacetValueFieldsFragment,
  FilterItemInput,
  FilterOperator,
  PaginationInput,
  SortLevelInput,
} from "../../graphql/generated/operations";
import type { QuerySortLevel } from "../query-bar/components/sort-strip/sort-strip.types";
import type { QueryFunction, QueryKey } from "@tanstack/react-query";

// 🏷️ Types

/**
 * One level or event page target among the reads made together.
 */
export interface BatchTarget {
  page: number;
  parent: string;
}

/**
 * An astronomical event; equal start and end mark an instant.
 */
export interface CalendarEventRecord {
  /**
   * The color views paint it in, set by `colorEvents`; none for a view's default.
   */
  color: null | string;
  /**
   * Whole minutes from start to end: 0 for an instant, Infinity with an open edge.
   */
  durationMinutes: number;
  end: Date;
  id: string;
  name: string;
  note: string;
  start: Date;
  /**
   * Local `YYYY-MM-DD` day the event starts on in its own zone.
   */
  startLocalDay?: null | string;
  /**
   * Local hour `0..23` the event starts in within its own zone.
   */
  startLocalHour?: null | number;
  tags: EventTagFieldsFragment[];
  timezone: string;
}

/**
 * One `calendarEvents` call's GraphQL variables.
 */
export type CalendarEventsCall = CalendarEventsQueryVariables;

/**
 * Input query accepted when building `calendarEvents` variables.
 */
export type CalendarEventsInputQuery = Omit<EventsReadQuery, "days"> & {
  days?: readonly [string, string] | undefined;
  extras?: GroupExtras | undefined;
  metrics?: readonly string[] | undefined;
  page?: number | PageQuery | undefined;
  pageSize?: number | undefined;
  pagination?: Partial<PageQuery> | undefined;
  /** Shifts `days` to the equal-length previous period when true. */
  previousPeriod?: boolean | undefined;
};

/**
 * Answered `calendarEvents` result: timezone, whole-set values, and page.
 */
export interface CalendarEventsRead {
  eventPage: EventPageRead | null;
  groupPage: CalendarGroupPageRead | null;
  timezone: string;
  values: readonly MetricValue[];
}

/**
 * Narrowed GraphQL variables produced for `calendarEvents`.
 */
export interface CalendarEventsVariables {
  filtering?: FilterItemInput[];
  grouping?: string[][];
  pagination?: PaginationInput;
  selection?: string[];
  sorting?: SortLevelInput[];
}

/**
 * Iterative traversal state while flattening nested filter groups.
 */
export interface CalendarFilterState {
  created: {
    entry: FilterItemInput;
    nested: FilterItemInput[];
    parent: FilterItemInput[];
  }[];
  items: FilterItemInput[];
  stack: {
    groups: readonly EventFilterGroupInput[];
    into: FilterItemInput[];
    rules: readonly EventFilterRuleInput[];
    skippedField: string | undefined;
  }[];
}

/**
 * One page of first-level groups answered by `calendarEvents`.
 */
export interface CalendarGroupPageRead {
  nodes: readonly CalendarGroupRead[];
  page: PageData;
}

/**
 * One group as a read answered it.
 */
export interface CalendarGroupRead {
  /** The `during_day` level's day, on a read grouped by it too. */
  day?: string;
  key: null | string;
  label: string;
  values: MetricValue[];
}

/**
 * A level's count reads, and where their counts go.
 */
export interface CountSlot {
  days: {
    byKey: Map<null | string, { count: number; day: string }[]>;
    pages: number[];
  };
  spans: { byKey: Map<null | string, number[]>; reads: number[][] };
}

/**
 * A half-open span of time: `start` is included and `end` is not.
 */
export interface DateSpan {
  end: Date;
  start: Date;
}

/**
 * Nested AND/OR filter group carried through client state before translation to `FilterItemInput`.
 */
export interface EventFilterGroupInput {
  combinator: EventFilterCombinator;
  groups?: EventFilterGroupInput[] | null | undefined;
  rules?: EventFilterRuleInput[] | null | undefined;
}

/**
 * One filter condition carried through client state before translation to `FilterItemInput`.
 */
export interface EventFilterRuleInput {
  filterOperator: FilterOperator;
  negated?: boolean | null | undefined;
  path: string[];
  values?: null | string[] | undefined;
}

/**
 * Grouping levels and optional color level carried through client state.
 */
export interface EventGroupingInput {
  colorBy?: EventGroupLevelInput | null | undefined;
  levels?: EventGroupLevelInput[] | null | undefined;
}

/**
 * One grouping level carried through client state before translation to `calendarEvents.grouping`.
 */
export interface EventGroupLevelInput {
  depth?: null | number | undefined;
  field: string;
  parent?: null | string | undefined;
  tags?: null | string[] | undefined;
}

/**
 * One page answered: events and place.
 */
export interface EventPageRead {
  events: CalendarEventRecord[];
  page: PageData;
}

/**
 * The span the data covers, and its zone.
 */
export interface EventsDataset {
  count: number;
  end: Date;
  start: Date;
  timezone: string;
}

/**
 * Selected columns and tags carried through client state.
 */
export interface EventSelectionInput {
  columns?: null | string[] | undefined;
  tags?: null | string[] | undefined;
}

/**
 * A first and last local day, `YYYY-MM-DD`, whose running events are counted.
 */
export interface EventSpan {
  first: string;
  last: string;
}

/**
 * Events read: the days, plus a filter, grouping, selection and sort.
 */
export interface EventsReadQuery {
  days: readonly [string, string];
  /** Only the events starting or ending on one of `days`. */
  edgesOnly?: boolean | undefined;
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
  sort?: null | QuerySortLevel[] | undefined;
}

/**
 * Group-level and leaf-event answers from reads made together.
 */
export interface GroupBatchRead {
  events: { parent: string; read: EventPageRead }[];
  levels: GroupPageRead[];
}

/**
 * Extra counts, metrics, and chart preview keys for a group read.
 */
export interface GroupExtras {
  columns?: null | string[] | undefined;
  compareToPrevious?: boolean | null | undefined;
  days?: boolean | null | undefined;
  metrics?: null | string[] | undefined;
  /** Groupable parent tag keys whose child tags Charts previews. */
  previews?: readonly string[] | undefined;
  /** Spans whose running events each group counts. */
  spans?: readonly EventSpan[] | undefined;
  tagRoot?: null | string | undefined;
  /** Metric slugs reading 0 over an empty compare side. */
  zeroIfEmpty?: readonly string[] | undefined;
}

/**
 * One group of a level as the API answered.
 */
export interface GroupNodeRead {
  columnCounts?: readonly number[];
  count: number;
  dayCounts?: { count: number; day: string }[];
  /** Its first page of events, when the depth reached it and it has no children. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews?: MetricGroup[];
  /** Events running through each span asked, in order. */
  spanCounts?: readonly number[];
  values?: MetricValue[];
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
  /** Once aborted, the read rejects and sends no more requests. */
  signal?: AbortSignal | undefined;
}

/**
 * A tree group: `children` is null until loaded.
 */
export interface LoadedGroup {
  children: LoadedGroup[] | null;
  columnCounts?: readonly number[];
  count: number;
  dayCounts?: { count: number; day: string }[];
  /** Its first page of events once read; null before. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  previews?: MetricGroup[];
  /** Events running through each span asked, in order. */
  spanCounts?: readonly number[];
  values?: MetricValue[];
}

/**
 * Which way a metric moved against the previous period.
 */
export type MetricDirection = "down" | "flat" | "up";

/**
 * A metrics tree group: values, loaded subgroups and child-tag previews.
 */
export interface MetricGroup {
  /** The subgroups loaded beneath it; none until its level is. */
  children?: readonly MetricGroup[];
  /** Whether it has subgroups to open into, loaded or not. */
  hasChildren?: boolean;
  id: string;
  isPreview: boolean;
  key: null | string;
  label: string;
  level: number;
  path: null | string;
  /** What an open group still waits for, drawn as placeholders. */
  pending?: PendingContents;
  /** The child tags its events carry, each measured. */
  previews?: readonly MetricGroup[];
  rank: null | string;
  values: MetricValue[];
}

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
 * The metrics of the whole set.
 */
export interface MetricsData {
  timezone: string;
  total: readonly MetricValue[];
}

/**
 * One metric's value, with the previous period's when compared.
 */
export interface MetricValue {
  metric: string;
  previous: null | number;
  value: null | number;
}

/**
 * A tag a menu lists, and whether it is only a folder.
 */
export interface OfferedValue {
  folder: boolean;
  value: FacetValueFieldsFragment;
}

/**
 * Prebuilt base and grouping context for `toOpenGroupCall`.
 */
export interface OpenGroupCallContext {
  base: CalendarEventsVariables;
  /** What the level's count reads count. */
  extras?: GroupExtras | undefined;
  /** Groupable parent tag keys for scoping default all-tags levels. */
  groupableParents?: readonly string[] | undefined;
  grouping?: EventGroupingInput | null | undefined;
  isLeaf?: boolean | undefined;
  pagination?: PaginationInput | undefined;
}

/**
 * Input query accepted when building an open-group `calendarEvents` call.
 */
export type OpenGroupCallQuery = EventsReadQuery & {
  extras?: GroupExtras | undefined;
  /** Groupable parent tag keys for scoping default all-tags levels. */
  groupableParents?: readonly string[] | undefined;
  page?: number | PageQuery | undefined;
  pageSize?: number | undefined;
};

/**
 * One opened group ancestor key, or null for Other.
 */
export interface OpenGroupStep {
  key: null | string;
}

/**
 * Where a page sits among the pages, and the total rows.
 */
export interface PageData {
  count: number;
  limit: number;
  page: number;
  total: number;
}

/**
 * A page's place from 1 and row limit; `flat` counts events.
 */
export interface PageQuery {
  flat?: boolean;
  limit: number;
  page: number;
}

/**
 * What an open group awaits, drawn as one stand-in child.
 */
export interface PendingContents {
  kind: "events" | "groups";
}

/**
 * Tracks a tag node's preview call indices.
 */
export interface PreviewSlot {
  currentIndex: number;
  node: GroupNodeRead;
  previousIndex?: number;
}

/** A read the client keeps: its key and its fetch. */
export interface ReadOptions<TData> {
  queryFn: QueryFunction<TData>;
  queryKey: QueryKey;
}

/**
 * A menu flag: Filter, Group, Select or Sort.
 */
export type TagMenuFlag =
  | "isFilterable"
  | "isGroupable"
  | "isSelectable"
  | "isSortable";
