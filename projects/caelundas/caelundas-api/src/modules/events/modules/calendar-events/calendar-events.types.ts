import type { DateRange } from "../../../filtering/filtering.types";
import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type { SortLevel } from "../sorting/sorting.types";
import type { CalendarEventsResultEntity } from "./calendar-events.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";
import type { QuerySqlHeading, QuerySqlNode } from "@codebase/persistence";

// 🏷️ Types

/** Answer returned by CalendarEventsService.read. */
export type CalendarEventsAnswer = GraphQLData<CalendarEventsResultEntity>;

/** One read's queries, alike in all but the path each opens. */
export interface CalendarEventsInputs {
  metrics?: null | readonly string[] | undefined;
  queries: readonly GraphQLData<QueryInput>[];
}

/** All validated calendarEvents inputs ready for execution. */
export interface ParsedCalendarEventsInput {
  dates: DateRange | null;
  filter: null | QuerySqlNode;
  /** Every grouping level; none for events or the whole set. */
  grouping: readonly EventGroupLevel[];
  page: Page;
  /** Each opened path's headings. */
  paths: readonly (readonly QuerySqlHeading[])[];
  selection: ParsedSelection;
  sort: readonly SortLevel[];
  spanDates: DateRange | null;
}

/** A validated selection, split by what each name is. */
export interface ParsedSelection {
  attributes: readonly string[];
  columns: readonly string[];
  eventSelection: EventSelection;
  metrics: readonly CatalogMetric[];
  /** Every name asked, once, in order. */
  names: readonly string[];
}
