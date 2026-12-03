import { compareNaturalPaths } from "../tags/modules/natural-order/natural-order.utilities";
import { NATURAL_COLLATOR } from "../tags/tags.constants";

import { EVENT_SORT_KEYS, NO_PLACE, SORT_SIGNS } from "./sorting.constants";

import type { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { SortLevel, TagRanks } from "./sorting.types";

// 🌎 Public Functions

/**
 * How tags rank when sorting by a tag: each tag's place in tree order, and
 * the path prefix beneath each root and tag.
 */
export function createTagRanks(facets: readonly EventFacetEntity[]): TagRanks {
  const prefixes = new Map<string, string>();
  const ranks = new Map<string, number>();
  let rank = 0;

  for (const facet of facets) {
    prefixes.set(`tag:${facet.id}`, `${facet.name} / `);

    for (const value of facet.values) {
      ranks.set(value.id, rank);
      prefixes.set(value.id, `${facet.name} / ${value.path} / `);
      rank += 1;
    }
  }

  return { prefixes, ranks };
}

/**
 * The events ordered by the levels that order events, later levels breaking
 * ties; as given when none does, so ties keep the order they came in.
 */
export function orderEvents(
  events: readonly CalendarEventEntity[],
  levels: readonly SortLevel[],
  ranks: TagRanks,
): CalendarEventEntity[] {
  const applicable = levels.filter((level) => EVENT_SORT_KEYS.has(level.key));

  if (applicable.length === 0) {
    return [...events];
  }

  return events.toSorted((left, right) => {
    for (const level of applicable) {
      const result =
        SORT_SIGNS[level.direction] *
        compareEvents(level, [left, right], ranks);

      if (result !== 0) {
        return result;
      }
    }

    return 0;
  });
}

/**
 * The tree with every level ordered by the levels, the first first and later
 * ones breaking ties; in its default order when there are none.
 */
export function orderGroups(
  nodes: readonly GroupNode[],
  levels: readonly SortLevel[],
  ranks: TagRanks,
): GroupNode[] {
  if (levels.length === 0) {
    return [...nodes];
  }

  const compare = (left: GroupNode, right: GroupNode): number => {
    for (const level of levels) {
      const result = compareGroups(level, [left, right], ranks);

      if (result !== 0) {
        return result;
      }
    }

    return 0;
  };
  const sorted = nodes.map((node) => ({ ...node }));
  // A loop rather than recursion keeps the stack flat however deep it goes.
  const pending = [sorted];

  for (let list = pending.pop(); list !== undefined; list = pending.pop()) {
    list.sort(compare);

    for (const node of list) {
      node.children = node.children.map((child) => ({ ...child }));
      pending.push(node.children);
    }
  }

  return sorted;
}

// 🔏 Private Functions

/** How two events order under one level, before its direction. */
function compareEvents(
  level: SortLevel,
  pair: readonly [CalendarEventEntity, CalendarEventEntity],
  ranks: TagRanks,
): number {
  const [left, right] = pair;
  const prefix = ranks.prefixes.get(level.tag ?? "");

  if (level.key === "name") {
    return NATURAL_COLLATOR.compare(left.name ?? "", right.name ?? "");
  }

  if (level.key === "tag") {
    return (
      placeTags(left.tags, prefix, ranks) - placeTags(right.tags, prefix, ranks)
    );
  }

  if (level.key === "duration") {
    return (left.durationMinutes ?? 0) - (right.durationMinutes ?? 0);
  }

  const [leftTime, rightTime] =
    level.key === "end" ? [left.end, right.end] : [left.start, right.start];

  return new Date(leftTime).getTime() - new Date(rightTime).getTime();
}

/** How two groups order under one level. */
function compareGroups(
  level: SortLevel,
  pair: readonly [GroupNode, GroupNode],
  ranks: TagRanks,
): number {
  const [left, right] = pair;
  const sign = SORT_SIGNS[level.direction];

  if (level.key === "name") {
    return sign * compareNaturalPaths(left.label, right.label);
  }

  if (level.key === "order") {
    return sign * compareNaturalPaths(left.rank, right.rank);
  }

  if (level.key === "tag") {
    const prefix = ranks.prefixes.get(level.tag ?? "");
    return (
      sign *
      (placeGroup(left, prefix, ranks) - placeGroup(right, prefix, ranks))
    );
  }

  // A metric orders the metrics query's groups; these have none to read.
  return (
    sign * (measureGroup(level.key, left) - measureGroup(level.key, right))
  );
}

/** A group's number for a key: its count, first start or end, or total duration. */
function measureGroup(key: SortLevel["key"], node: GroupNode): number {
  const first = node.events[0];
  const start = (): number =>
    first === undefined ? 0 : new Date(first.start).getTime();
  const measures: Partial<Record<SortLevel["key"], () => number>> = {
    count: () => node.count,
    duration: () =>
      node.events.reduce((sum, event) => sum + (event.durationMinutes ?? 0), 0),
    end: () =>
      node.events.reduce(
        (least, event) => Math.min(least, new Date(event.end).getTime()),
        first === undefined ? 0 : new Date(first.end).getTime(),
      ),
    first: start,
    start,
  };

  return measures[key]?.() ?? 0;
}

/** Where a group falls by a tag: the lowest place of any tag its events carry beneath it. */
function placeGroup(
  node: GroupNode,
  prefix: string | undefined,
  ranks: TagRanks,
): number {
  return placeTags(
    node.events.flatMap((event) => event.tags),
    prefix,
    ranks,
  );
}

/** Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last ascending and first descending. */
function placeTags(
  tags: readonly CalendarEventEntity["tags"][number][],
  prefix: string | undefined,
  ranks: TagRanks,
): number {
  let lowest = NO_PLACE;

  for (const tag of tags) {
    if (prefix !== undefined && tag.path.startsWith(prefix)) {
      lowest = Math.min(lowest, ranks.ranks.get(tag.id) ?? NO_PLACE);
    }
  }

  return lowest;
}
