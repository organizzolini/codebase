import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { listThroughSpans } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { useDayColumn } from "./hooks/use-day-column/use-day-column";

import type { AllDayColumn } from "../../calendar-all-day.types";
import type {
  UseAllDayColumnsProperties,
  UseAllDayColumnsResult,
} from "./use-all-day-columns.types";

// 🧩 Hook

/**
 * Gives the all-day row's groups, each day's and the whole week's, or none while their own counts are unread.
 */
export function useAllDayColumns(
  properties: Readonly<UseAllDayColumnsProperties>,
): UseAllDayColumnsResult {
  const { days, timeZone, toSpanGroups } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { toPlace } = useOpenPlaces();
  const { toColumn } = useDayColumn({ toSpanGroups });

  // 🏗 Setup
  const { columns, week } = useMemo(() => {
    const dates = days.map((day) => formatCalendarDate(day, timeZone));
    const first = dates[0] ?? "";
    const last = dates.at(-1) ?? "";
    // The span of every day shown, which one day has not.
    const whole =
      first === last ? undefined : listThroughSpans([first, last]).at(-1);
    const built: AllDayColumn[] = [];

    // A loop rather than a mapping callback keeps the call stack shallow.
    for (const day of dates) {
      built.push(toColumn(day, { first, last }));
    }

    const place = toPlace("week", first);
    const groups =
      whole === undefined ? [] : toSpanGroups({ place, span: whole });

    return {
      columns: built,
      week: groups?.length === 0 ? null : { groups, place },
    };
  }, [days, formatCalendarDate, timeZone, toColumn, toPlace, toSpanGroups]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, week };
}
