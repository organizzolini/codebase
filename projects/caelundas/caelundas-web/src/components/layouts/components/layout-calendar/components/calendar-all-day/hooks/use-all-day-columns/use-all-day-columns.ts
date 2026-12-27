import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import {
  addCalendarDays,
  listThroughSpans,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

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

  // 🏗 Setup
  const { columns, week } = useMemo(() => {
    const dates = days.map((day) => formatCalendarDate(day, timeZone));
    const first = dates[0] ?? "";
    // The spans the load counted: each day's, then the week's, which one day has not.
    const spans = listThroughSpans([first, dates.at(-1) ?? ""]);
    const whole = days.length > 1 ? spans.pop() : undefined;
    const built: AllDayColumn[] = [];

    // A loop rather than a mapping callback keeps the call stack shallow.
    for (const span of spans) {
      const day = addCalendarDays(span.first, 1);
      const place = toPlace("all-day", day);

      built.push({
        day,
        groups: toSpanGroups({ leftOut: whole, place, span }),
        place,
      });
    }

    const place = toPlace("week", first);
    const groups =
      whole === undefined ? [] : toSpanGroups({ place, span: whole });

    return {
      columns: built,
      week: groups?.length === 0 ? null : { groups, place },
    };
  }, [days, formatCalendarDate, timeZone, toSpanGroups, toPlace]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, week };
}
