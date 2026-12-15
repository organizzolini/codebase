import { formatCalendarDate } from "../../querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { EventGroupNode } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LoadedGroup } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { BandedGroups, DayGroupsView } from "./layout-calendar.types";

// 🌎 Public Functions

/**
 * The ids of the groups, and of every group nested beneath them.
 */
export function listGroupIds(groups: readonly EventGroupNode[]): string[] {
  const ids: string[] = [];
  const pending = [...groups];

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    ids.push(group.id);
    pending.push(...group.children);
  }

  return ids;
}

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
 * The groups with events on a day, as the cells' nodes: each counts that day's events, and an open one holds its children.
 * One with no color of its own takes its parent's.
 */
export function toDayGroups(
  groups: readonly LoadedGroup[],
  day: string,
  view: Readonly<DayGroupsView>,
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  const pending = groups
    .map((group) => ({
      group,
      into: roots,
      parentColor: undefined as string | undefined,
    }))
    .toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    const { group, into, parentColor } = item;
    const count = countOnDay(group, day) - countBanded(group, day, view);

    if (count > 0) {
      const isOpen = view.expanded.has(group.id);
      const node: EventGroupNode = {
        children: [],
        color: colorGroup(group, view, parentColor),
        count,
        events: isOpen ? listDayEvents(group, day, view) : [],
        id: group.id,
        key: group.key,
        label: group.label,
        level: group.level,
        path: [group.label],
      };

      into.push(node);

      if (isOpen) {
        pending.push(
          ...(group.children ?? [])
            .map((child) => ({
              group: child,
              into: node.children,
              parentColor: node.color,
            }))
            .toReversed(),
        );
      }
    }
  }

  return roots;
}

// 🔏 Private Functions

/**
 * A group's own color by its key, else its parent's; none when neither has one.
 */
function colorGroup(
  group: LoadedGroup,
  view: Readonly<DayGroupsView>,
  parentColor: string | undefined,
): string | undefined {
  return view.colors?.get(group.key ?? "") ?? parentColor;
}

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

/**
 * The events an open last-level group has read that run through a day, colored as the loaded ones are.
 */
function listDayEvents(
  group: LoadedGroup,
  day: string,
  view: Readonly<DayGroupsView>,
): CalendarEventRecord[] {
  const banded = new Set((view.banded.get(group.id) ?? []).map(({ id }) => id));
  const events: CalendarEventRecord[] = [];

  for (const event of group.events?.events ?? []) {
    if (isOnDay(event, day, view.timeZone) && !banded.has(event.id)) {
      events.push(
        view.colorOf === undefined
          ? event
          : { ...event, color: view.colorOf(event) },
      );
    }
  }

  return events;
}
