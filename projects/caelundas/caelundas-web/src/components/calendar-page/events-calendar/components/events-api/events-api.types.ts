import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSelectionInput,
  EventSortLevelInput,
} from "../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  GroupOrder,
  Period,
} from "../calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * One page answered: events, groups in order, and place.
 */
export interface EventPageRead {
  events: CalendarEventRecord[];
  groupOrder: GroupOrder[] | null;
  page: PageData;
}

/**
 * Events read: a period, plus an optional filter, grouping, selection and sort.
 */
export interface EventsReadQuery {
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  period: Period;
  select?: EventSelectionInput | null | undefined;
  sort?: EventSortLevelInput[] | null | undefined;
}

/**
 * Where a page sits: place, size, page count and total rows.
 */
export interface PageData {
  count: number;
  number: number;
  size: number;
  total: number;
}

/**
 * The page asked for: its place from 1 and size.
 */
export interface PageQuery {
  number: number;
  size: number;
}
