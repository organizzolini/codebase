import { use, useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import {
  addCalendarDays,
  formatCalendarDate as formatDay,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { useGridViews } from "../../../calendar-month-grid/hooks/use-grid-views/use-grid-views";
import { usePlacedGroups } from "../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";

import type { UseOpenPlacesResult } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places.types";
import type { AllDayColumnView } from "../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../calendar-open-groups/calendar-open-groups.types";
import type { AllDayColumn } from "../../calendar-all-day.types";
import type {
  UseAllDayColumnsProperties,
  UseAllDayColumnsResult,
} from "./use-all-day-columns.types";

// 🧩 Hook

/**
 * Gives each day of the all-day row its groups, or none while its own counts are unread.
 */
export function useAllDayColumns(
  properties: Readonly<UseAllDayColumnsProperties>,
): UseAllDayColumnsResult {
  const { days, groupColors, timeZone } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { toPlace } = useOpenPlaces();
  const { findSpanIndex } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();
  const { colorOf, expanded, failed, grouping, groups, spans } = use(
    CalendarGroupsContext,
  );

  // 🏗 Setup
  const columns = useMemo(() => {
    const built: AllDayColumn[] = [];

    // A loop rather than a mapping callback keeps the call stack shallow.
    for (const day of days) {
      const formatted = formatCalendarDate(day, timeZone);
      const before = addCalendarDays(formatted, -1);
      const after = addCalendarDays(formatted, 1);
      // The groups read may count another week's days, or a month's spans, until this week's land.
      const spanIndex = findSpanIndex(spans, { first: before, last: after });
      const isRead = groups !== null && spanIndex !== -1;

      built.push({
        day: formatted,
        groups:
          grouping.levels.length > 0 && !isRead
            ? null
            : toPlacedGroups(
                groups ?? [],
                toColumnView(
                  {
                    colorOf,
                    colors: groupColors,
                    day: formatted,
                    expanded,
                    failed,
                    spanIndex,
                    timeZone,
                  },
                  toPlace,
                ),
              ),
        place: toPlace("all-day", formatted),
        time: day.getTime(),
      });
    }

    return built;
  }, [
    colorOf,
    days,
    expanded,
    failed,
    findSpanIndex,
    formatCalendarDate,
    groupColors,
    grouping,
    groups,
    spans,
    timeZone,
    toPlace,
    toPlacedGroups,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns };
}

// 🔏 Private Functions

/**
 * What an all-day column draws of the loaded groups: the events running through its day, as its span counted them.
 */
function toColumnView(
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
      formatDay(event.start, timeZone) < day &&
      day < formatDay(event.end, timeZone),
    place: toPlace("all-day", day),
  };
}
