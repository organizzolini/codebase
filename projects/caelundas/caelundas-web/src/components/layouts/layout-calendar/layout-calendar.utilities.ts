import { KEY_FORMATS_BY_FIELD } from "../../querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { NATURAL_COLLATOR } from "../../querying/query-bar/components/group-strip/components/event-group-order/event-group-order.constants";
import {
  NO_GROUP_RANK,
  PATH_SEPARATOR,
} from "../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";
import { formatCalendarDate } from "../../querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LoadedGroup } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  DayGroupsView,
  KeyedBucket,
  KeyedGroupsView,
  KeyedParent,
} from "./layout-calendar.types";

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
 * The name of a level's "No …" group: its parent's, over every root's tags; the field's, or the default's.
 */
export function nameKeyless(
  current: EventGroupLevelInput,
  fields: readonly EventGroupField[],
  parentLabel?: string,
): string {
  if (parentLabel !== undefined) {
    return parentLabel;
  }

  if (current.field === ALL_TAGS_FIELD) {
    return DEFAULT_GROUP_LABEL;
  }

  const field = fields.find(({ id }) => id === current.field);
  const parent = field?.nodes.find(({ id }) => id === current.parent);

  return parent?.name ?? field?.label ?? current.field;
}

/**
 * The groups with events on a day, as the nodes the cells draw: each counts the events it has that day, and an open one holds its subgroups, or at the last level the events of the day it has read.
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

/**
 * Groups events by their own keys, a level at a time, as the groups of a table are: an event falls in every group it has a key for, and a level it has none for holds it under "No …".
 */
export function toKeyedGroups(
  events: readonly CalendarEventRecord[],
  view: Readonly<KeyedGroupsView>,
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  let parents: KeyedParent[] = [{ children: roots, events, id: "", key: null }];

  // Built a level at a time rather than by recursion, keeping the stack flat however deep the grouping goes.
  for (const [level, current] of view.grouping.entries()) {
    const only =
      view.grouping[level - 1]?.field === current.field
        ? current.parent
        : undefined;
    const next: KeyedParent[] = [];

    for (const parent of parents) {
      // A level that refines one group leaves the others whole.
      if (only !== undefined && only !== null && parent.key !== only) {
        next.push(parent);
      } else {
        next.push(...splitKeyed(parent, level, view));
      }
    }

    parents = next;
  }

  return roots;
}

// 🔏 Private Functions

/**
 * Puts an event in the group of each of its keys under a path; whether it had any.
 */
function addKeyed(
  buckets: Map<string, KeyedBucket>,
  event: CalendarEventRecord,
  at: Readonly<{
    keys: readonly EventGroupKeyFieldsFragment[];
    within: string | undefined;
  }>,
): boolean {
  let hasKey = false;

  for (const key of at.keys) {
    if (at.within === undefined || key.path?.startsWith(at.within) === true) {
      const bucket = buckets.get(key.key) ?? { events: [], key };

      hasKey = true;

      // A tag listed twice for one event still puts the event in the group once.
      if (bucket.events.at(-1) !== event) {
        bucket.events.push(event);
      }

      buckets.set(key.key, bucket);
    }
  }

  return hasKey;
}

/**
 * The events of a parent that have a key at a level, each with the group it falls in; those with none last, under "No …".
 */
function collectKeyed(
  events: readonly CalendarEventRecord[],
  level: number,
  within: string | undefined,
): KeyedBucket[] {
  const buckets = new Map<string, KeyedBucket>();
  const lacking: CalendarEventRecord[] = [];

  for (const event of events) {
    if (
      !addKeyed(buckets, event, { keys: event.groups[level] ?? [], within })
    ) {
      lacking.push(event);
    }
  }

  return lacking.length === 0
    ? [...buckets.values()]
    : [...buckets.values(), { events: lacking, key: null }];
}

/**
 * The events colored as the loaded ones are, as they are when nothing colors them.
 */
function colorEvents(
  events: readonly CalendarEventRecord[],
  colorOf: KeyedGroupsView["colorOf"],
): CalendarEventRecord[] {
  const colored: CalendarEventRecord[] = [];

  for (const event of events) {
    colored.push(
      colorOf === undefined ? event : { ...event, color: colorOf(event) },
    );
  }

  return colored;
}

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
 * Where a level splits a parent: under which path, and by which label; null when it cannot, as a scoped level under a group with no tag.
 */
function getScope(
  current: EventGroupLevelInput | undefined,
  parent: KeyedParent,
): null | { isScoped: boolean; parentLabel?: string; within?: string } {
  const isScoped =
    current?.field === ALL_TAGS_FIELD && current.depth !== undefined;

  // A level over every root's tags splits a group by the tags beneath its own.
  if (!isScoped) {
    return { isScoped };
  }

  return parent.tagPath === null
    ? null
    : {
        isScoped,
        ...(parent.label === undefined ? {} : { parentLabel: parent.label }),
        ...(parent.tagPath === undefined
          ? {}
          : { within: `${parent.tagPath}${PATH_SEPARATOR}` }),
      };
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
 * What a group reads, from its key or, with none, "No …".
 */
function labelKeyed(
  key: EventGroupKeyFieldsFragment | null,
  field: string | undefined,
  name: string,
): string {
  if (key === null) {
    return `No ${name}`;
  }

  const format =
    field === undefined ? undefined : KEY_FORMATS_BY_FIELD.get(field);

  return (
    key.label ?? (key.path === null ? (format?.(key.key) ?? key.key) : key.key)
  );
}

/**
 * Adds the made groups to their parent in order, and answers each as the parent of the next level.
 */
function linkKeyed(
  parent: KeyedParent,
  made: readonly { bucket: KeyedBucket; node: EventGroupNode }[],
): KeyedParent[] {
  const next: KeyedParent[] = [];

  for (const { bucket, node } of made) {
    parent.children.push(node);
    next.push({
      children: node.children,
      events: bucket.events,
      id: node.id,
      key: node.key,
      label: node.label,
      tagPath: bucket.key?.path ?? null,
    });
  }

  return next;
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

/**
 * The path a group shows: its key's below the root, or its label alone.
 */
function pathKeyed(
  key: EventGroupKeyFieldsFragment | null,
  label: string,
): string[] {
  return key?.path?.split(PATH_SEPARATOR).slice(1).filter(Boolean) ?? [label];
}

/**
 * What a group sorts by: its key's rank, path or key; last when it has no key.
 */
function rankKeyed(key: EventGroupKeyFieldsFragment | null): string {
  return key === null ? NO_GROUP_RANK : (key.rank ?? key.path ?? key.key);
}

/**
 * Splits a parent's events into the groups of a level, adding them to the parent, and answers each as the parent of the next level; none when the level leaves the parent whole.
 */
function splitKeyed(
  parent: KeyedParent,
  level: number,
  view: Readonly<KeyedGroupsView>,
): KeyedParent[] {
  const current = view.grouping[level];
  const scope = getScope(current, parent);

  if (current === undefined || scope === null) {
    return [];
  }

  const buckets = collectKeyed(parent.events, level, scope.within);

  // A group none of whose events have a tag beneath its own stays whole.
  if (scope.isScoped && buckets[0]?.key === null) {
    return [];
  }

  const name = nameKeyless(current, view.fields, scope.parentLabel);
  const made: { bucket: KeyedBucket; node: EventGroupNode; rank: string }[] =
    [];

  // Loops rather than mapping callbacks keep the call stack shallow.
  for (const bucket of buckets) {
    made.push({
      bucket,
      ...toKeyedNode(bucket, parent, { level, name, view }),
    });
  }

  made.sort((left, right) => NATURAL_COLLATOR.compare(left.rank, right.rank));

  return linkKeyed(parent, made);
}

/**
 * One group of a level: what it reads, its events colored, and what it sorts by.
 */
function toKeyedNode(
  bucket: KeyedBucket,
  parent: KeyedParent,
  at: Readonly<{
    level: number;
    name: string;
    view: Readonly<KeyedGroupsView>;
  }>,
): { node: EventGroupNode; rank: string } {
  const { level, name, view } = at;
  const key = bucket.key?.key ?? null;
  const field = view.grouping[level]?.field;
  const label = labelKeyed(bucket.key, field, name);
  const rank = rankKeyed(bucket.key);

  return {
    node: {
      children: [],
      color: view.colors?.get(key ?? ""),
      count: bucket.events.length,
      events: colorEvents(bucket.events, view.colorOf),
      id: `${parent.id}/${String(level)}:${key ?? ""}`,
      key,
      label,
      level,
      path: pathKeyed(bucket.key, label),
      rank,
    },
    rank,
  };
}
