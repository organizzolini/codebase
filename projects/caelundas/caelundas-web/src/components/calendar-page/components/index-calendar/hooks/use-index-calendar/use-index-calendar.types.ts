import type {
  FacetFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  FilterRule,
  PageData,
} from "../../../../../calendar-frame/events-api.types";
import type { AllDayMode } from "../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { CalendarSearch } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseCalendarQueryResult } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarSymbols } from "../../components/event-glyphs/calendar-symbols.types";

// 🏷️ Types

/**
 * Search parameters, facets, and page data for `useIndexCalendar`.
 */
export interface UseIndexCalendarOptions {
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** The layout drawn, whose period a picked day snaps to. */
  layout?: LayoutName | undefined;
  page?: null | PageData | undefined;
  /** The link's query, whose sorts the handler writes. */
  query: Pick<UseCalendarQueryResult, "onChange" | "value">;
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
  handleFilterChange: (rules: FilterRule[]) => void;
  /** Removes every rule but the days. */
  handleFilterClear: () => void;
  handleSortChange: (next: readonly SortLevelInput[] | undefined) => void;
  sort: readonly SortLevelInput[] | undefined;
  symbols: CalendarSymbols;
}
