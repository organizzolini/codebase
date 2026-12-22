import { toPlace } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { toEventDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { AllDayColumnView } from "../../layout-calendar.types";
import type { PlacedGroupsView } from "../calendar-open-groups/calendar-open-groups.types";
import type { AllDayMode } from "./calendar-all-day.types";

// 🌎 Public Functions

/**
 * Reads a link value as a state: `c` and `e` name the ends, anything else the groups.
 */
export function parseAllDayMode(value: unknown): AllDayMode | undefined {
  if (value === "c") {
    return "contracted";
  }

  return value === "e" ? "expanded" : undefined;
}

/**
 * Writes a state as the link's value: the groups are the default, so none.
 */
export function toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined {
  if (mode === "contracted") {
    return "c";
  }

  return mode === "expanded" ? "e" : undefined;
}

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
    // Read events overlap both ends of a span, one ending at the next midnight too, which its last day leaves out.
    holds: (event) => {
      const [startDay, lastDay] = toEventDays(event, timeZone);

      return startDay < day && day < lastDay;
    },
    place: toPlace("all-day", day),
  };
}

// 🔏 Private Functions
