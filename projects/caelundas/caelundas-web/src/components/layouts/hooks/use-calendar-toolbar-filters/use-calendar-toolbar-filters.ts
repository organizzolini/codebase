import { useCalendarDatePicker } from "../use-calendar-date-picker/use-calendar-date-picker";
import { useEventsCalendar } from "../use-index-parts/hooks/use-events-calendar/use-events-calendar";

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
  const { filters, layout, navigation, scale } = properties;

  // 🪝 Hooks
  const dates = useCalendarDatePicker();
  const { createDatePicker } = useEventsCalendar();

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
