import { useNavigate, useSearch } from "@tanstack/react-router";

import { formatCalendarDate } from "../../components/calendar/events-calendar/components/calendar-window/calendar-window.utilities";
import { toAllDaySearch } from "../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";
import { toWindowSearch } from "../../components/page/calendar-date-picker/calendar-date-picker.utilities";

import { readLayoutParameters } from "./use-layout-params.utilities";

import type { QueryParameters } from "../use-query-params/use-query-params.types";
import type {
  LayoutParameters,
  UseLayoutParamsResult,
} from "./use-layout-params.types";

// 🧩 Hook

/**
 * Writes the layout's link changes in one place; the day pushes a history entry, the look replaces it.
 */
export function useLayoutParams(timeZone: string): UseLayoutParamsResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  // Only the layout's keys, shared structurally, so a change to the sky alone does not render the page again.
  const params = useSearch({
    from: "/",
    select: readLayoutParameters,
    structuralSharing: true,
  });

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
      updateSearch({ ...toWindowSearch(layout, range), page: undefined });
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
    params,
  };
}
