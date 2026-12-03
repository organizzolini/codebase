import { useNavigate } from "@tanstack/react-router";

import { toWindowSearch } from "../../components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities";
import { formatCalendarDate } from "../../components/calendar-page/events-calendar/components/calendar-window/calendar-window.utilities";
import { toAllDaySearch } from "../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";

import type { QueryParameters as QueryParameters } from "../use-query-params/use-query-params.types";
import type {
  LayoutParameters as LayoutParameters,
  UseLayoutParamsResult as UseLayoutParamsResult,
} from "./use-layout-params.types";

// 🧩 Hook

/**
 * Writes the layout's link changes in one place; the day pushes a history entry, the look replaces it.
 */
export function useLayoutParams(timeZone: string): UseLayoutParamsResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const updateSearch = (
    change: Partial<LayoutParameters & Pick<QueryParameters, "page">>,
    replace = false,
  ): void => {
    void navigate({
      replace,
      search: (previous) => ({ ...previous, ...change }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleAllDayModeChange: (mode) => {
      updateSearch({ "layout.ad": toAllDaySearch(mode) }, true);
    },
    handleColorsChange: (enabled) => {
      updateSearch({ "layout.colors": enabled ? undefined : false }, true);
    },
    handleCompareChange: (enabled) => {
      updateSearch({ "layout.compare": enabled ? true : undefined }, true);
    },
    handleDateChange: (date) => {
      // A new day is a new list, so its pages start over.
      updateSearch({
        "layout.date": formatCalendarDate(date, timeZone),
        page: undefined,
      });
    },
    handleDayOpen: (layout, day) => {
      // A new history entry, so back returns to the layout above; everything else in the link stays.
      updateSearch({
        layout,
        "layout.date": day,
        "layout.days": undefined,
        page: undefined,
      });
    },
    handleLayoutChange: (layout) => {
      // The table's extra days stay behind with a layout change.
      updateSearch({ layout, "layout.days": undefined, page: undefined });
    },
    handleRangeChange: (layout, range) => {
      // The table's days and the timeline's scale are the layout's own; the other
      // layouts open on the range's first day, and keep what they are.
      updateSearch(toWindowSearch(layout, range));
    },
    handleScaleChange: (scale) => {
      updateSearch({ "layout.scale": scale });
    },
    handleSymbolsChange: (symbols) => {
      updateSearch(
        { "layout.symbols": symbols === "emojis" ? "emojis" : undefined },
        true,
      );
    },
  };
}
