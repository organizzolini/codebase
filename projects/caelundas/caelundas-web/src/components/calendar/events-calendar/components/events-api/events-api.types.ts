import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSelectionInput,
  EventSortLevelInput,
  PageInfoFieldsFragment,
} from "../../../../../graphql/generated/operations";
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
  sort?: EventSortLevelInput[] | null | undefined;
}

/**
 * Where a page sits: its place and size, and the total rows.
 */
export type PageData = PageInfoFieldsFragment & { total: number };

/**
 * A page's place from 1 and size; `flat` counts events.
 */
export interface PageQuery {
  flat?: boolean;
  number: number;
  size: number;
}
