import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSelectionInput,
} from "../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "../../../../querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../calendar-loader/calendar-records.types";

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
 * Where a page sits: its place, row limit and page count, and the total rows.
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
