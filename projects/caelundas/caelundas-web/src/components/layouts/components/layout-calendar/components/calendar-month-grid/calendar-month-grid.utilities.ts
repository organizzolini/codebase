import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { BandedGroups, DayGroupsView } from "../../layout-calendar.types";
import type { PlacedGroupsView } from "../calendar-open-groups/calendar-open-groups.types";

// 🌎 Public Functions

/**
 * The events the bars' groups hold, by the id of every group at any level, which is the id the API gives it too.
 */
export function toBandedGroups(
  groups: readonly EventGroupNode[],
): BandedGroups {
  const banded = new Map<string, readonly CalendarEventRecord[]>();
  const pending = [...groups];

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    banded.set(group.id, group.events);
    pending.push(...group.children);
  }

  return banded;
}

/**
 * What a day cell draws of the loaded groups: each day's counted events, less those a band draws.
 */
export function toCellView(
  day: string,
  view: Readonly<DayGroupsView>,
): PlacedGroupsView {
  const { banded, colorOf, colors, expanded, failed, timeZone } = view;

  return {
    colorOf,
    colors,
    countOf: (group) => countOnDay(group, day) - countBanded(group, day, view),
    expanded,
    failed,
    holds: (event, group) =>
      isOnDay(event, day, timeZone) &&
      !(banded.get(group.id) ?? []).some(({ id }) => id === event.id),
    place: day,
  };
}

// 🔏 Private Functions

/**
 * How many events that run through a day a band draws out of a group, open or closed.
 */
function countBanded(
  group: LoadedGroup,
  day: string,
  view: Readonly<DayGroupsView>,
): number {
  let count = 0;

  for (const event of view.banded.get(group.id) ?? []) {
    if (isOnDay(event, day, view.timeZone)) {
      count += 1;
    }
  }

  return count;
}

/**
 * How many events a group has on a day, none when the API counted no days for it.
 */
function countOnDay(group: LoadedGroup, day: string): number {
  // A loop rather than `find` keeps the call stack shallow.
  for (const counted of group.dayCounts ?? []) {
    if (counted.day === day) {
      return counted.count;
    }
  }

  return 0;
}

/**
 * Whether an event runs through a day, as the day is in the zone.
 */
function isOnDay(
  event: CalendarEventRecord,
  day: string,
  timeZone: string,
): boolean {
  return (
    formatCalendarDate(event.start, timeZone) <= day &&
    day <= formatCalendarDate(event.end, timeZone)
  );
}
