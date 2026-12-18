import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { AllDayMode } from "../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { CalendarSymbols } from "../../../layouts/components/tag-lead/components/event-glyphs/calendar-symbols.types";
import type { EventGroupField } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type { PageData } from "../../components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

// 🏷️ Types

/**
 * Search parameters, facets, and page data for `useIndexCalendar`.
 */
export interface UseIndexCalendarOptions {
  facets?: readonly FacetFieldsFragment[] | undefined;
  page?: null | PageData | undefined;
  search?: CalendarSearch | undefined;
}

/**
 * Derived display state and sort handlers for `IndexCalendar`.
 */
export interface UseIndexCalendarResult {
  allDayMode: AllDayMode | undefined;
  anchor: Date;
  colors: boolean;
  compare: boolean;
  fields: readonly EventGroupField[];
  firstPosition: number | undefined;
  handleSortChange: (next: readonly QuerySortLevel[] | undefined) => void;
  sort: readonly QuerySortLevel[] | undefined;
  symbols: CalendarSymbols;
}
