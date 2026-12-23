import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type { MetricValueEntity } from "../../../metrics/metrics.entities";
import type {
  CatalogMetric,
  MeasuredSpan,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type { GroupSortLevel, SortLevel } from "../sorting/sorting.types";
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

/** An inclusive run of local days, first and last, each as YYYY-MM-DD. */
export interface DaySpan {
  first: string;
  last: string;
}

/** What the measured rows of one statement are read with. */
export interface MeasureContext {
  catalog: MetricCatalog;
  columns: readonly string[];
  /** Whether During keys are measured over their own periods. */
  isSpanned: boolean;
  metrics: readonly CatalogMetric[];
  /** The whole measured span. */
  span: MeasuredSpan;
  /** The day spans each group counts the events running through. */
  spans: readonly DaySpan[];
  /** The column of each measured value in a `group` row. */
  statementColumns: ReadonlyMap<string, string>;
  tags: readonly string[];
}

/** The measured rows of one statement, read. */
export interface MeasuredRows {
  /** Each group of the page's values by its key, in the page's order. */
  groups: ReadonlyMap<string, GraphQLData<MetricValueEntity>[]>;
  /** The whole set's values. */
  whole: GraphQLData<MetricValueEntity>[];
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
  groupLevels: readonly GroupSortLevel[];
  sortMetrics: readonly CatalogMetric[];
}

/** Validated selection split into columns, tags, metrics, spans, days and event shaping. */
export interface ParsedSelection {
  columns: readonly string[];
  /** Whether each group's events are counted per day. */
  days: boolean;
  eventSelection: EventSelection;
  metrics: readonly CatalogMetric[];
  spans: readonly DaySpan[];
  tags: readonly string[];
}
