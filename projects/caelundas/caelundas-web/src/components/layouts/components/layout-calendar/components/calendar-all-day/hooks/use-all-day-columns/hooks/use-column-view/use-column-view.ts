import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { formatCalendarDate } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { UseOpenPlacesResult } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places.types";
import type { AllDayColumnView } from "../../../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../../../calendar-open-groups/calendar-open-groups.types";
import type { UseColumnViewResult } from "./use-column-view.types";

// 🧩 Hook

/**
 * Says what an all-day column draws of the loaded groups.
 */
export function useColumnView(): UseColumnViewResult {
  // 🪝 Hooks
  const { toPlace } = useOpenPlaces();

  // 🏗 Setup
  const toColumnView = useCallback(
    (column: Readonly<AllDayColumnView>): PlacedGroupsView =>
      readColumnView(column, toPlace),
    [toPlace],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toColumnView };
}

// 🔏 Private Functions

/**
 * What an all-day column draws of the loaded groups: the events running through its day, as its span counted them.
 */
function readColumnView(
  column: Readonly<AllDayColumnView>,
  toPlace: UseOpenPlacesResult["toPlace"],
): PlacedGroupsView {
  const { colorOf, colors, day, expanded, failed, spanIndex, timeZone } =
    column;

  return {
    colorOf,
    colors,
    countOf: (group) => group.spanCounts?.[spanIndex] ?? 0,
    expanded,
    failed,
    // The days the span counts read: an event ending at the next midnight is through this day.
    holds: (event) =>
      formatCalendarDate(event.start, timeZone) < day &&
      day < formatCalendarDate(event.end, timeZone),
    place: toPlace("all-day", day),
  };
}
