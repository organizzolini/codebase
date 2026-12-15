import { formatCalendarDate } from "../../querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { EventGroupNode } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LoadedGroup } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { DayGroupsView } from "./layout-calendar.types";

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
 * The events the loaded groups hold, each once: those of the open last-level groups.
 */
export function listLoadedEvents(
  groups: readonly LoadedGroup[],
): CalendarEventRecord[] {
  const found = new Map<string, CalendarEventRecord>();
  const pending = [...groups];

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    pending.push(...(group.children ?? []));

    for (const event of group.events?.events ?? []) {
      found.set(event.id, event);
    }
  }

  return [...found.values()];
}

/**
 * The groups with events on a day, as the cells' nodes: each counts that day's events, and an open one holds its children.
 */
export function toDayGroups(
  groups: readonly LoadedGroup[],
  day: string,
  view: Readonly<DayGroupsView>,
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  const pending = groups.map((group) => ({ group, into: roots })).toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    const { group, into } = item;
    const count = countOnDay(group, day) - countBanded(group, day, view);

    if (count > 0) {
      const isOpen = view.expanded.has(group.id);
      const node: EventGroupNode = {
        children: [],
        color: group.key === null ? undefined : view.colors?.get(group.key),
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
            .map((child) => ({ group: child, into: node.children }))
            .toReversed(),
        );
      }
    }
  }

  return roots;
}

// 🔏 Private Functions

/**
 * How many events a band draws that a group holds, loaded under it, that run through a day.
 */
function countBanded(
  group: LoadedGroup,
  day: string,
  view: Readonly<DayGroupsView>,
): number {
  const found = new Set<string>();
  const pending = [group];

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    pending.push(...(item.children ?? []));

    for (const event of item.events?.events ?? []) {
      if (view.banded.has(event.id) && isOnDay(event, day, view.timeZone)) {
        found.add(event.id);
      }
    }
  }

  return found.size;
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
  const events: CalendarEventRecord[] = [];

  for (const event of group.events?.events ?? []) {
    if (isOnDay(event, day, view.timeZone) && !view.banded.has(event.id)) {
      events.push(
        view.colorOf === undefined
          ? event
          : { ...event, color: view.colorOf(event) },
      );
    }
  }

  return events;
}
