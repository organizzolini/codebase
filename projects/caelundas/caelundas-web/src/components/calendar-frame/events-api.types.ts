import type {
  CalendarEventsQueryVariables,
  EventAttributeFieldsFragment,
  EventFilterCombinator,
  FilterItemInput,
  FilterOperator,
  PaginationInput,
  SortLevelInput,
} from "../../graphql/generated/operations";
import type { QueryFunction, QueryKey } from "@tanstack/react-query";

// 🏷️ Types

/**
 * A menu flag: Filter, Group, Select or Sort.
 */
export type AttributeMenuFlag =
  | "isFilterable"
  | "isGroupable"
  | "isSelectable"
  | "isSortable";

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
  attributes: EventAttributeFieldsFragment[];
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
  key: null | string;
  label: string;
  /** The day, `2026-03-15`, or month, `2026-03`, on a read by one; null is open. */
  period?: null | string;
  values: MetricValue[];
}

/**
 * A level's count reads, and where their counts go.
 */
export interface CountSlot {
  /** Where each group's start and end periods were read, when counted. */
  periods: null | {
    byKey: Map<null | string, PeriodCount[]>;
    ends: number[];
    starts: number[];
    window: PeriodWindow;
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
 * A field of each event itself, such as its start.
 */
export interface EventFieldFragment {
  icon: null | string;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: null | string;
  slug: string;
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
 * Each level's slugs, as the link and the API's grouping take them.
 */
export type EventGrouping = readonly (readonly string[])[];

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
 * Selected columns and attributes carried through client state.
 */
export interface EventSelectionInput {
  attributes?: null | string[] | undefined;
  columns?: null | string[] | undefined;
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
  grouping?: EventGrouping | undefined;
  select?: EventSelectionInput | null | undefined;
  sort?: null | SortLevelInput[] | undefined;
}

/**
 * An attribute or date group with its values, as menus read it.
 */
export interface FacetFieldsFragment {
  /**
   * The event field it is, or whose date group it is.
   */
  eventField?: EventFieldFragment;
  icon: null | string;
  id: string;
  isDefaultGroup: boolean;
  isDerived: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: null | string;
  /**
   * A date group's period, such as `decade`, and the answer's name for it.
   */
  period?: string;
  periodName?: string;
  section: null | string;
  values: FacetValueFieldsFragment[];
}

/**
 * One value of an attribute, with the events that carry it.
 */
export interface FacetValueFieldsFragment {
  count: number;
  icon: null | string;
  id: string;
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: null | string;
  section: null | string;
}

/**
 * One filter rule as the link and the API spell it.
 */
export interface FilterRule {
  field: string;
  operator: FilterOperator;
  values: string[];
}

/**
 * Group-level and leaf-event answers from reads made together.
 */
export interface GroupBatchRead {
  events: { parent: string; read: EventPageRead }[];
  levels: GroupPageRead[];
}

/**
 * Extra counts and metrics for a group read.
 */
export interface GroupExtras {
  attributeRoot?: null | string | undefined;
  columns?: null | string[] | undefined;
  compareToPrevious?: boolean | null | undefined;
  /** The days or months each group counts its events on. */
  periods?: PeriodWindow | undefined;
  metrics?: null | string[] | undefined;
  /** Spans whose running events each group counts. */
  spans?: readonly EventSpan[] | undefined;
  /** Metric slugs reading 0 over an empty compare side. */
  zeroIfEmpty?: readonly string[] | undefined;
}

/**
 * One group of a level as the API answered.
 */
export interface GroupNodeRead {
  columnCounts?: readonly number[];
  count: number;
  /** Its first page of events, when the depth reached it and it has no children. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  periodCounts?: PeriodCount[];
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
  /** What else to count in each group. */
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
  /** Its first page of events once read; null before. */
  events: EventPageRead | null;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  periodCounts?: PeriodCount[];
  /** Events read for one place alone, by the place's name. */
  placeEvents?: ReadonlyMap<string, EventPageRead>;
  /** Events running through each span asked, in order. */
  spanCounts?: readonly number[];
  values?: MetricValue[];
}

/**
 * Which way a metric moved against the previous period.
 */
export type MetricDirection = "down" | "flat" | "up";

/**
 * A metrics tree group: values and loaded subgroups.
 */
export interface MetricGroup {
  /** The subgroups loaded beneath it; none until its level is. */
  children?: readonly MetricGroup[];
  /** Whether it has subgroups to open into, loaded or not. */
  hasChildren?: boolean;
  id: string;
  key: null | string;
  label: string;
  level: number;
  path: null | string;
  /** What an open group still waits for, drawn as placeholders. */
  pending?: PendingContents;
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
 * Prebuilt base and grouping context for `toOpenGroupCall`.
 */
export interface OpenGroupCallContext {
  base: CalendarEventsVariables;
  /** What the level's count reads count. */
  extras?: GroupExtras | undefined;
  grouping?: EventGrouping | undefined;
  isLeaf?: boolean | undefined;
  pagination?: PaginationInput | undefined;
}

/**
 * Input query accepted when building an open-group `calendarEvents` call.
 */
export type OpenGroupCallQuery = EventsReadQuery & {
  extras?: GroupExtras | undefined;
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
  page: number;
  size: number;
  total: number;
}

/**
 * A page's place from 1 and size in rows; `flat` counts events.
 */
export interface PageQuery {
  flat?: boolean;
  page: number;
  size: number;
}

/**
 * What an open group awaits, drawn as one stand-in child.
 */
export interface PendingContents {
  kind: "events" | "groups";
}

/** A group's events in one day, `2026-03-15`, or month, `2026-03`. */
export interface PeriodCount {
  count: number;
  period: string;
}

/** A group's events beginning or ending in a period; null is open. */
export interface PeriodEdge {
  count: number;
  period: null | string;
}

/**
 * The days or months counted, first to last, each named as its counts are.
 */
export interface PeriodWindow {
  by: "day" | "month";
  first: string;
  last: string;
}

/** A read the client keeps: its key and its fetch. */
export interface ReadOptions<TData> {
  queryFn: QueryFunction<TData>;
  queryKey: QueryKey;
}
