import { formatDerivedKey } from "../../../../querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.utilities";
import { ALL_TAGS_FIELD } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { compareNatural } from "../../../../querying/query-bar/components/group-strip/components/event-group-order/event-group-order.utilities";

import {
  AGGREGATE_SORT_KEYS,
  EVENT_SORT_KEYS,
  NO_GROUP_ID,
  NO_GROUP_LABEL,
  TAG_PATH_SEPARATOR,
} from "./calendar-groups.constants";

import type {
  EventGroupKeyFieldsFragment,
  FacetFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { CalendarEventRecord } from "../calendar-loader/calendar-records.types";
import type {
  CalendarEventGroup,
  CalendarGroupBucket,
  CalendarGroupReference,
  CellGroupOrdering,
} from "./calendar-groups.types";

/**
 * Names the group an event falls under; each falls under one, so a cell's counts add up.
 */
export function createGroupOf(
  grouping: EventGrouping,
  roots?: ReadonlyMap<string, number>,
  level = 0,
): (event: CalendarEventRecord) => CalendarGroupReference {
  const first = grouping[level];
  // Read here rather than by isDefaultGrouping, which would add a frame to every stack beneath.
  const isDefault =
    first?.field === ALL_TAGS_FIELD && first.depth === undefined;
  const picksTags = !isDefault && first?.tags !== undefined;

  return (event) => {
    const key = getPrimaryKey(event, { isDefault, level, picksTags, roots });

    return key === undefined
      ? { id: NO_GROUP_ID, key: null, label: NO_GROUP_LABEL }
      : {
          id: key.key,
          key: key.key,
          label:
            key.label ??
            (key.path === null && first !== undefined
              ? formatDerivedKey(first.field, key.key)
              : key.key),
        };
  };
}

/**
 * Each tag root's place in the order the API lists them, those that group by default ahead of the rest.
 */
export function getRootOrder(
  facets: readonly FacetFieldsFragment[],
): Map<string, number> {
  const order = new Map<string, number>();

  for (const [index, facet] of facets.entries()) {
    order.set(facet.name, facet.isDefaultGroup ? index : facets.length + index);
  }

  return order;
}

/**
 * Splits events into groups of the first grouping level, in tag order, the group with no key last.
 */
export function groupCalendarEvents(
  events: readonly CalendarEventRecord[],
  options: Readonly<
    Partial<CellGroupOrdering> & {
      colors?: ReadonlyMap<string, string> | undefined;
      grouping: EventGrouping;
      level?: number;
    }
  >,
): CalendarEventGroup[] {
  const groups: CalendarEventGroup[] = [];

  for (const bucket of collectBuckets(events, {
    grouping: options.grouping,
    isSorted: options.isSorted === true,
    level: options.level ?? 0,
    roots: options.roots,
  })) {
    const { key } = bucket.ref;

    groups.push({
      ...bucket.ref,
      color:
        (key === null ? undefined : options.colors?.get(key)) ??
        getDominantColor(bucket.events),
      events: bucket.events,
      rank: bucket.rank,
    });
  }

  return orderByAggregates(groups, options.aggregates ?? []);
}

/**
 * Whether the grouping is the default: every tag root at its first level.
 */
export function isDefaultGrouping(grouping: EventGrouping): boolean {
  const [first] = grouping;

  return first?.field === ALL_TAGS_FIELD && first.depth === undefined;
}

/**
 * What a sort asks of a cell's groups: whether the API ordered the events, and the sorts that measure a group.
 */
export function toGroupSort(
  sorts: readonly GroupSort[] | undefined,
  roots: ReadonlyMap<string, number> | undefined,
): CellGroupOrdering {
  const levels = sorts ?? [];
  const aggregates: GroupSort[] = [];

  // Only the levels before the first event sort count: an earlier level wins.
  for (const level of levels) {
    if (!AGGREGATE_SORT_KEYS.has(level.key)) {
      break;
    }

    aggregates.push(level);
  }

  return {
    aggregates,
    isSorted: levels.some((level) => EVENT_SORT_KEYS.has(level.key)),
    roots,
  };
}

/**
 * Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
 */
function collectBuckets(
  events: readonly CalendarEventRecord[],
  options: Readonly<{
    grouping: EventGrouping;
    isSorted: boolean;
    level: number;
    roots: ReadonlyMap<string, number> | undefined;
  }>,
): CalendarGroupBucket[] {
  const { grouping, isSorted, level, roots } = options;
  const isDefault = level === 0 && isDefaultGrouping(grouping);
  const groupOf = createGroupOf(grouping, roots, level);
  const ordering = isDefault ? roots : undefined;
  const buckets = new Map<string, CalendarGroupBucket>();

  for (const event of events) {
    const reference = groupOf(event);
    const key = getPrimaryKey(event, {
      isDefault,
      level,
      picksTags: !isDefault && grouping[level]?.tags !== undefined,
      roots,
    });
    const bucket =
      buckets.get(reference.id) ?? createBucket(reference, key, ordering);

    bucket.events.push(event);
    buckets.set(reference.id, bucket);
  }

  // Under a sort the events came in the API's order, and so do their groups.
  return [...buckets.values()].toSorted(
    isSorted ? compareKeyedFirst : compareGroups,
  );
}

/**
 * Orders groups by their tags' order, the group of events with no key last.
 */
function compareGroups(
  left: CalendarGroupBucket,
  right: CalendarGroupBucket,
): number {
  if (left.ref.key === null || right.ref.key === null) {
    return Number(left.ref.key === null) - Number(right.ref.key === null);
  }

  return left.order === right.order
    ? compareNatural(left.rank, right.rank)
    : left.order - right.order;
}

/**
 * Keeps groups as they came, the group of events with no key last.
 */
function compareKeyedFirst(
  left: CalendarGroupBucket,
  right: CalendarGroupBucket,
): number {
  return Number(left.ref.key === null) - Number(right.ref.key === null);
}

/**
 * An empty bucket for a group, ranked by its key's tag and its root's place.
 */
function createBucket(
  reference: CalendarGroupReference,
  key: EventGroupKeyFieldsFragment | undefined,
  ordering: ReadonlyMap<string, number> | undefined,
): CalendarGroupBucket {
  return {
    events: [],
    order: getRootPlace(key, ordering),
    rank: key?.rank ?? key?.path ?? key?.key ?? reference.label,
    ref: reference,
  };
}

/**
 * The key of the deepest picked tag, first by path, so an event files under its own tag.
 */
function findDeepestKey(
  keys: readonly EventGroupKeyFieldsFragment[],
): EventGroupKeyFieldsFragment | undefined {
  let deepest: EventGroupKeyFieldsFragment | undefined;
  let most = -1;

  for (const key of keys) {
    const names = (key.path ?? "").split(TAG_PATH_SEPARATOR).length;

    if (names > most) {
      deepest = key;
      most = names;
    }
  }

  return deepest;
}

/**
 * The color most of the events share, the first met winning a tie; none when none has one.
 */
function getDominantColor(
  events: readonly CalendarEventRecord[],
): string | undefined {
  const counts = new Map<string, number>();
  let best: string | undefined;
  let bestCount = 0;

  for (const event of events) {
    if (event.color !== null) {
      const count = (counts.get(event.color) ?? 0) + 1;

      counts.set(event.color, count);

      if (count > bestCount) {
        best = event.color;
        bestCount = count;
      }
    }
  }

  return best;
}

/**
 * The key an event is grouped under: by default that of its first root in order, a default root before any other.
 */
function getPrimaryKey(
  event: CalendarEventRecord,
  options: Readonly<{
    isDefault: boolean;
    level: number;
    picksTags?: boolean;
    roots: ReadonlyMap<string, number> | undefined;
  }>,
): EventGroupKeyFieldsFragment | undefined {
  const { isDefault, level, picksTags, roots } = options;
  const keys = event.groups[level] ?? [];
  let best: EventGroupKeyFieldsFragment | undefined;
  let bestOrder = Number.POSITIVE_INFINITY;

  for (const key of isDefault && roots !== undefined ? keys : []) {
    const order = getRootPlace(key, roots);

    if (order < bestOrder) {
      best = key;
      bestOrder = order;
    }
  }

  if (picksTags === true) {
    return findDeepestKey(keys);
  }

  return best ?? keys[0];
}

/**
 * A key's root's place in the order of roots, past every root when it has none.
 */
function getRootPlace(
  key: EventGroupKeyFieldsFragment | undefined,
  roots: ReadonlyMap<string, number> | undefined,
): number {
  // The root is the path's first name; a key with no path has its label.
  const root = `${key?.path ?? key?.label}`
    .split(TAG_PATH_SEPARATOR, 1)
    .join("");

  return roots?.get(root) ?? Number.POSITIVE_INFINITY;
}

/**
 * A group's number under a count or first sort: its events, or when its first starts.
 */
function measureGroup(group: CalendarEventGroup, key: string): number {
  if (key === "count") {
    return group.events.length;
  }

  let first = Number.POSITIVE_INFINITY;

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of group.events) {
    first = Math.min(first, event.start.getTime());
  }

  return first;
}

/**
 * Orders the groups by the aggregate sorts, later ones breaking ties; groups that tie keep their order.
 */
function orderByAggregates(
  groups: CalendarEventGroup[],
  sorts: readonly GroupSort[],
): CalendarEventGroup[] {
  if (sorts.length === 0) {
    return groups;
  }

  let ordered = groups;

  // The last sort first, each one stable, so an earlier sort decides and a later one breaks its ties.
  for (const sort of sorts.toReversed()) {
    const sign = sort.direction === "desc" ? -1 : 1;

    ordered = ordered.toSorted(
      (left, right) =>
        sign *
        (sort.key === "order"
          ? compareNatural(left.rank, right.rank)
          : measureGroup(left, sort.key) - measureGroup(right, sort.key)),
    );
  }

  return ordered;
}
