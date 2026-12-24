import { toPlace } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { AllDayColumnView } from "../../layout-calendar.types";
import type { PlacedGroupsView } from "../calendar-open-groups/calendar-open-groups.types";

// 🌎 Public Functions

/**
 * What an all-day column draws of the loaded groups: the events running through its day, as its span counted them.
 */
export function toColumnView(
  column: Readonly<AllDayColumnView>,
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

// 🔏 Private Functions
