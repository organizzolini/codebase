import { useCalendarDatePicker } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker";

import type {
  UseCalendarToolbarFiltersProperties,
  UseCalendarToolbarFiltersResult,
} from "./use-calendar-toolbar-filters.types";

// 🧩 Hook

/**
 * Gives the toolbar's filters the date range to draw: how the period moves and the picker that sets it.
 */
export function useCalendarToolbarFilters(
  properties: Readonly<UseCalendarToolbarFiltersProperties>,
): UseCalendarToolbarFiltersResult {
  const { createDatePicker, filters, layout, navigation, scale } = properties;

  // 🪝 Hooks
  const dates = useCalendarDatePicker();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toolbarFilters: filters?.({
      navigation,
      picker: createDatePicker({ ...properties, dates, layout, scale }),
    }),
  };
}
