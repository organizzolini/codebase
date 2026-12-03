import type {
  EventFilterGroupInput,
  EventGroupingInput,
  EventSelectionInput,
  EventSortLevelInput,
} from "../../../../../graphql/generated/operations";
import type { Period } from "../calendar-loader/calendar-records.types";

// 🏷️ Types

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
