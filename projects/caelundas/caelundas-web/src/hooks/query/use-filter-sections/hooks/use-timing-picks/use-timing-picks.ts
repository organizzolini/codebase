import { useMemo } from "react";

import { formatCalendarDate } from "../../../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import {
  DERIVED_FIELD_IDS,
  DERIVED_OPERATORS,
  NUMBER_OPERATORS,
  WEEKDAYS,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { useEventStamp } from "../../../../events/use-event-stamp/use-event-stamp";
import { useQueryMenu } from "../../../use-query-menu/use-query-menu";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { UseTimingPicksResult } from "./use-timing-picks.types";

// 🧩 Hook

/**
 * Lists the timing rules an event can be filtered to.
 */
export function useTimingPicks(): UseTimingPicksResult {
  // 🪝 Hooks
  const { formatDuration } = useEventStamp();

  const { readLocalHour, readLocalWeekday } = useQueryMenu();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const listTimingPicks = (
      event: Readonly<CalendarEventRecord>,
    ): {
      detail: string;
      icon: string;
      id: string;
      label: string;
      pick: EventQueryPick;
    }[] => {
      const zone = event.timezone;
      const startDay = formatCalendarDate(event.start, zone);
      const endDay = formatCalendarDate(event.end, zone);
      const weekday = readLocalWeekday(event.start, zone);
      const hour = readLocalHour(event.start, zone);
      const range = (day: string): EventQueryPick => ({
        fieldId: DERIVED_FIELD_IDS.date,
        multi: false,
        operator: DERIVED_OPERATORS.between,
        value: [day, day],
      });
      const picks = [
        {
          detail: startDay,
          icon: "calendar-1",
          id: "start-day",
          label: "Start · Day",
          pick: range(startDay),
        },
      ];

      if (endDay !== startDay) {
        picks.push({
          detail: endDay,
          icon: "calendar-1",
          id: "end-day",
          label: "End · Day",
          pick: range(endDay),
        });
      }

      picks.push(
        {
          detail: WEEKDAYS[weekday]?.[0] ?? String(weekday),
          icon: "calendar-check",
          id: "start-weekday",
          label: "Start · Weekday",
          pick: {
            fieldId: DERIVED_FIELD_IDS.weekday,
            multi: true,
            operator: DERIVED_OPERATORS.isAnyOf,
            value: String(weekday),
          },
        },
        {
          detail: `${String(hour)}:00`,
          icon: "clock",
          id: "start-hour",
          label: "Start · Hour",
          pick: {
            fieldId: DERIVED_FIELD_IDS.hour,
            multi: false,
            operator: NUMBER_OPERATORS.eq,
            value: hour,
          },
        },
        {
          detail: formatDuration(event.durationMinutes),
          icon: "hourglass",
          id: "duration",
          label: "Duration",
          pick: {
            fieldId: DERIVED_FIELD_IDS.durationMinutes,
            multi: false,
            operator: NUMBER_OPERATORS.eq,
            value: event.durationMinutes,
          },
        },
      );

      return picks;
    };

    return { listTimingPicks };
  }, [formatCalendarDate, formatDuration]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
