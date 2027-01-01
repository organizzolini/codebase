import { useMemo } from "react";

import { WEEK_DAYS } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  addCalendarDays,
  toEventDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { isHourLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { useKeyedGroups } from "../../components/event-group-calendar/components/event-group-calendar-block/hooks/use-keyed-groups/use-keyed-groups";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type {
  UseNamedGroupsProperties,
  UseNamedGroupsResult,
} from "./use-named-groups.types";

// 🧩 Hook

/**
 * Gives the groups read, or, for the week and day, whose groups no read lists, those of their events that open in place.
 */
export function useNamedGroups(
  properties: Readonly<UseNamedGroupsProperties>,
): UseNamedGroupsResult {
  const {
    fields,
    grouping,
    isDivided = false,
    layout,
    near,
    read,
    sort,
    timeZone,
  } = properties;
  const { events } = near;
  const [first, last] = near.days;

  // 🪝 Hooks
  const { toKeyedGroups } = useKeyedGroups();

  // 🏗 Setup
  const groups = useMemo(() => {
    if (!isHourLayout(layout)) return read;

    // Only the All week row keeps groups to open once they divide the days.
    const weekly = layout === "calendar-week" ? ([first, last] as const) : null;
    const opened = isDivided ? listWeekly(events, weekly, timeZone) : events;

    return toKeyedGroups(opened, {
      colorOf: undefined,
      colors: undefined,
      fields,
      grouping,
      sort,
    });
  }, [
    events,
    fields,
    first,
    grouping,
    isDivided,
    last,
    layout,
    read,
    sort,
    timeZone,
    toKeyedGroups,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}

// 🔏 Private Functions

/**
 * The events running through any of the weeks; none without weeks.
 */
function listWeekly(
  events: readonly CalendarEventRecord[],
  weeks: null | readonly [string, string],
  timeZone: string,
): CalendarEventRecord[] {
  const weekly: CalendarEventRecord[] = [];

  if (weeks === null) return weekly;

  const [first, last] = weeks;

  for (const event of events) {
    const [startDay, endDay] = toEventDays(event, timeZone);

    for (
      let sunday = first;
      sunday <= last;
      sunday = addCalendarDays(sunday, WEEK_DAYS)
    ) {
      if (
        startDay < sunday &&
        endDay > addCalendarDays(sunday, WEEK_DAYS - 1)
      ) {
        weekly.push(event);
        break;
      }
    }
  }

  return weekly;
}
