import { OPEN_EDGE_TIMES } from "../../../../../../../../../calendar-frame/events-api.constants";
import {
  DERIVED_FIELD_IDS,
  DISCRETE_OPERATORS,
  NUMBER_OPERATORS,
  WEEKDAYS,
} from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useCalendarDays } from "../../../../../../hooks/use-calendar-days/use-calendar-days";
import { useEventFormat } from "../../../../../../hooks/use-event-format/use-event-format";
import { useEventQueryMenu } from "../../../use-event-query-menu/use-event-query-menu";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventQueryPick } from "../../../../event-menu.types";
import type { UseTimingPicksResult } from "./use-timing-picks.types";

// 🧩 Hook

/**
 * Lists the timing rules an event can be filtered to: days, start weekday and hour, duration.
 */
export function useTimingPicks(): UseTimingPicksResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { formatDuration } = useEventFormat();
  const { readLocalHour, readLocalWeekday } = useEventQueryMenu();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The timing rules an event can be filtered to: days, start weekday and hour, duration.
   */
  function listTimingPicks(event: Readonly<CalendarEventRecord>): {
    detail: string;
    icon: string;
    id: string;
    label: string;
    pick: EventQueryPick;
  }[] {
    const zone = event.timezone;
    const startDay = formatCalendarDate(event.start, zone);
    const endDay = formatCalendarDate(event.end, zone);
    const weekday = readLocalWeekday(event.start, zone);
    const hour = readLocalHour(event.start, zone);
    const range = (day: string): EventQueryPick => ({
      fieldId: DERIVED_FIELD_IDS.date,
      multi: false,
      operator: NUMBER_OPERATORS.between,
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
          operator: DISCRETE_OPERATORS.isAnyOf,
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

    // An open edge has no day, hour or length to filter to.
    return picks.filter(({ id }) =>
      id === "duration"
        ? Number.isFinite(event.durationMinutes)
        : !OPEN_EDGE_TIMES.has(
            (id === "end-day" ? event.end : event.start).getTime(),
          ),
    );
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { listTimingPicks };
}
