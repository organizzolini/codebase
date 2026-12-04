import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventFilterField } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Creates the filter fields of an event and describes a tag option.
 */
export interface UseFilterFieldsResult {
  /**
   * Builds the filter fields: one per tag root in the facets.
   */
  createEventFilterFields: (
    facets: readonly EventFacet[],
  ) => EventFilterField[];
  /**
   * What a tag option says beneath its name.
   */
  describeTagOption: (option: FilterOption) => string | undefined;
  /**
   * The filter fields of the facets and those a view offers.
   */
  listFilterFields: (
    facets: readonly EventFacet[],
    view: CalendarViewName,
    columns: readonly string[] | undefined,
  ) => { fields: EventFilterField[]; offered: readonly EventFilterField[] };
  // TODO: Declare what the hook returns.
}
