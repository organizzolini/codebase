import type { DateRange } from "../../../filtering/filtering.types";
import type { CatalogMetric } from "../../../metrics/modules/measures/measures.types";
import type { EventGroupFacet } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type { SortFacet } from "../sorting/sorting.types";
import type { CalendarEventsResultEntity } from "./calendar-events.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";
import type { QuerySqlNode } from "@codebase/persistence";

// 🏷️ Types

/** Answer returned by CalendarEventsService.read. */
export type CalendarEventsAnswer = GraphQLData<CalendarEventsResultEntity>;

/** Input accepted by CalendarEventsService.read. */
export interface CalendarEventsInput {
  metrics?: null | readonly string[];
  query: GraphQLData<QueryInput>;
}

/** All validated calendarEvents inputs ready for execution. */
export interface ParsedCalendarEventsInput {
  dates: DateRange | null;
  filter: null | QuerySqlNode;
  /** Every grouping facet; none for events or the whole set. */
  grouping: readonly EventGroupFacet[];
  page: Page;
  selection: ParsedSelection;
  sort: readonly SortFacet[];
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
