import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type { SortLevel } from "../sorting/sorting.types";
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

/** All validated calendarEvents inputs ready for execution. */
export interface ParsedCalendarEventsInput {
  dates: DateRange | null;
  filter: EventFilterGroup | null;
  firstLevel: readonly EventGroupLevel[];
  grouped: boolean;
  overlapDates: DateRange | null;
  page: Page;
  selection: ParsedSelection;
  sort: readonly SortLevel[];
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
