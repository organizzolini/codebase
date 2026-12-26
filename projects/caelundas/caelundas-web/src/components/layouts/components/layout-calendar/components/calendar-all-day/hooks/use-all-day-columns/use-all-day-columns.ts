import { use, useMemo } from "react";

import { toPlace } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { addCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { findSpanIndex } from "../../../calendar-month-grid/calendar-month-grid.utilities";
import { toPlacedGroups } from "../../../calendar-open-groups/calendar-open-groups.utilities";
import { toColumnView } from "../../calendar-all-day.utilities";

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
                toColumnView({
                  colorOf,
                  colors: groupColors,
                  day: formatted,
                  expanded,
                  failed,
                  spanIndex,
                  timeZone,
                }),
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
    formatCalendarDate,
    groupColors,
    grouping,
    groups,
    spans,
    timeZone,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns };
}
