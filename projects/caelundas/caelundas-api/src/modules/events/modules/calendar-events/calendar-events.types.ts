import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type {
  CatalogMetric,
  MeasuredSpan,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type {
  SortDirection,
  SortLevel,
  TagRanks,
} from "../sorting/sorting.types";
import type {
  CalendarEventsArguments,
  CalendarEventsResultEntity,
} from "./calendar-events.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** Answer returned by CalendarEventsService.read. */
export type CalendarEventsAnswer = GraphQLData<CalendarEventsResultEntity>;

/** Input accepted by CalendarEventsService.read. */
export type CalendarEventsInput = GraphQLData<CalendarEventsArguments>;

/** One validated sort level for grouped calendarEvents queries. */
export type CalendarSortLevel =
  | {
      direction: SortDirection;
      kind: "catalog-metric";
      metric: CatalogMetric;
    }
  | {
      kind: "standard";
      level: SortLevel;
    };

/** An inclusive run of local days, first and last, each as YYYY-MM-DD. */
export interface DaySpan {
  first: string;
  last: string;
}

/** Shared context for measuring metrics over events. */
export interface MeasureEventsContext {
  catalog: MetricCatalog;
  index: TagIndex;
  metrics: readonly CatalogMetric[];
  span: MeasuredSpan;
}

/** Shared context for measuring metrics and distinct counts on one group. */
export interface MeasureGroupContext extends MeasureEventsContext {
  clipped: boolean;
  columns: readonly string[];
  spans: readonly DaySpan[];
  tags: readonly string[];
  timezone: string;
}

/** Shared context for ordering first-level groups. */
export interface OrderGroupsContext {
  catalog: MetricCatalog;
  clipped: boolean;
  index: TagIndex;
  ranks: TagRanks;
  sort: ParsedCalendarSort;
  span: MeasuredSpan;
  timezone: string;
}

/** All validated calendarEvents inputs ready for execution. */
export interface ParsedCalendarEventsInput {
  dates: DateRange | null;
  filter: EventFilterGroup | null;
  firstLevel: readonly EventGroupLevel[];
  grouped: boolean;
  overlapDates: DateRange | null;
  page: Page;
  selection: ParsedSelection;
  sort: ParsedCalendarSort;
}

/** Validated sort split for events, first-level groups, and sort metrics. */
export interface ParsedCalendarSort {
  eventLevels: readonly SortLevel[];
  groupLevels: readonly CalendarSortLevel[];
  sortMetrics: readonly CatalogMetric[];
}

/** Validated selection split into columns, tags, metrics, spans and event shaping. */
export interface ParsedSelection {
  columns: readonly string[];
  eventSelection: EventSelection;
  metrics: readonly CatalogMetric[];
  spans: readonly DaySpan[];
  tags: readonly string[];
}

/** Span resolved for a query and whether a date filter bounds it. */
export interface ResolvedSpan {
  clipped: boolean;
  span: MeasuredSpan;
}
