import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSortLevelInput,
} from "../../../../../graphql/generated/operations";
import type { Period } from "../calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Events read: a period, plus an optional filter, grouping and sort.
 */
export interface EventsReadQuery {
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  period: Period;
  sort?: EventSortLevelInput[] | null | undefined;
}
