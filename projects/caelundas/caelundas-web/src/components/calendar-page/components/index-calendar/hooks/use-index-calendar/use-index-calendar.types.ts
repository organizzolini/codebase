import type {
  AttributeFieldsFragment,
  SortingFacetInput,
} from "../../../../../../graphql/generated/operations";
import type {
  GroupingWrite,
  PageData,
  SortWrite,
  ValuedAttribute,
} from "../../../../../calendar-frame/events-api.types";
import type { AllDayMode } from "../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { UseCalendarQueryResult } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarSymbols } from "../../components/event-glyphs/calendar-symbols.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * Search parameters, attributes, and page data for `useIndexCalendar`.
 */
export interface UseIndexCalendarOptions {
  /** The attributes query's rows, which write out the link's roots. */
  attributes?: readonly AttributeFieldsFragment[] | undefined;
  page?: null | PageData | undefined;
  /** The link's query, which the handlers write through. */
  query: Pick<UseCalendarQueryResult, "onChange" | "value">;
  search?: CalendarSearch | undefined;
  valuedAttributes?: readonly ValuedAttribute[] | undefined;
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
  handleFilterChange: (rules: QueryFilterRule[]) => void;
  /** Removes every rule but the days. */
  handleFilterClear: () => void;
  handleGroupingChange: GroupingWrite;
  handleSortChange: SortWrite;
  sort: readonly SortingFacetInput[] | undefined;
  symbols: CalendarSymbols;
}
