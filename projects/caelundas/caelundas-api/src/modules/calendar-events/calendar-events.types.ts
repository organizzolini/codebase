import type { Page } from "../events/modules/pagination/pagination.types";
import type { EventSelection } from "../events/modules/selection/selection.types";
import type {
  SortDirection,
  SortLevel,
  TagRanks,
} from "../events/modules/sorting/sorting.types";
import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type {
  CatalogMetric,
  MetricCatalog,
} from "../metrics/modules/measures/measures.types";
import type { MeasuredSpan } from "../metrics/modules/measures/modules/measure-registry/measure-registry.types";
import type { TagIndex } from "../tags/tags.types";
import type { CalendarEventsResultEntity } from "./calendar-events.entities";
import type { CalendarEventsArguments } from "./calendar-events.inputs";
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

/** Validated selection split into columns, tags, metrics and event shaping. */
export interface ParsedSelection {
  columns: readonly string[];
  eventSelection: EventSelection;
  metrics: readonly CatalogMetric[];
  tags: readonly string[];
}

/** Span resolved for a query and whether a date filter bounds it. */
export interface ResolvedSpan {
  clipped: boolean;
  span: MeasuredSpan;
}
