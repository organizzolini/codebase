import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  ArrangeContext,
  UseArrangeEventGroupsResult,
} from "./use-arrange-event-groups.types";

// 🧩 Hook

/**
 * Gives how a group tree is ordered, by tag or as the events came and then by the sorts, and colored.
 */
export function useArrangeEventGroups(): UseArrangeEventGroupsResult {
  // 🎁 Result
  return { arrangeEventGroups };
}

// 🔏 Private Functions

/**
 * Orders every level of a tree and colors each group, a level at a time.
 */
function arrangeEventGroups(
  nodes: EventGroupNode[],
  context: Readonly<ArrangeContext>,
): EventGroupNode[] {
  let result: EventGroupNode[] = nodes;
  const pending: {
    isFirst: boolean;
    level: EventGroupNode[];
    parent?: EventGroupNode;
  }[] = [{ isFirst: true, level: nodes }];

  // A loop rather than recursion keeps the stack flat however deep it goes.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    const compare = createLevelCompare(item.level, context, item.isFirst);
    let ordered =
      compare === undefined ? item.level : item.level.toSorted(compare);

    // The last sort first, each one stable, so an earlier sort decides and a later one breaks its ties.
    for (const sort of context.aggregates.toReversed()) {
      ordered = ordered.toSorted(createSortCompare(item.level, ordered, sort));
    }

    if (item.parent === undefined) {
      result = ordered;
    } else {
      item.parent.children = ordered;
    }

    for (const node of ordered) {
      node.color = getGroupColor(node, context.colors);
      pending.push({ isFirst: false, level: node.children, parent: node });
    }
  }

  return result;
}

/**
 * Compares groups by event order under a sort, or by root place at the default's first level.
 */
function createLevelCompare(
  level: readonly EventGroupNode[],
  context: Readonly<ArrangeContext>,
  isFirst: boolean,
): ((left: EventGroupNode, right: EventGroupNode) => number) | undefined {
  const { isDefault, isSorted, places, roots } = context;

  if (isSorted) {
    const firsts = new Map<EventGroupNode, number>();

    for (const [index, node] of level.entries()) {
      const [first] = node.events;

      firsts.set(
        node,
        (first === undefined ? undefined : places.get(first)) ?? index,
      );
    }

    // The API ordered the events, so the groups keep the order their first events came in, the keyless last.
    return (left, right) =>
      Number(left.key === null) - Number(right.key === null) ||
      (firsts.get(left) ?? 0) - (firsts.get(right) ?? 0);
  }

  if (isFirst && isDefault && roots !== undefined) {
    // The sort is stable, so roots in one place keep their order by tag.
    return (left, right) =>
      (roots.get(left.path[0] ?? "") ?? Number.MAX_SAFE_INTEGER) -
      (roots.get(right.path[0] ?? "") ?? Number.MAX_SAFE_INTEGER);
  }

  return undefined;
}

/**
 * Compares two groups under one sort, measured beforehand: by tag order, count or first start, directed.
 */
function createSortCompare(
  tagOrder: readonly EventGroupNode[],
  level: readonly EventGroupNode[],
  sort: QuerySortLevel,
): (left: EventGroupNode, right: EventGroupNode) => number {
  const measures = new Map<EventGroupNode, number>();
  const sign = sort.sortDirection === "DESC" ? -1 : 1;

  for (const node of level) {
    let measure = node.events.length;

    if (sort.sortKey === "ORDER") {
      measure = tagOrder.indexOf(node);
    } else if (sort.sortKey !== "COUNT") {
      measure = Number.POSITIVE_INFINITY;

      for (const event of node.events) {
        measure = Math.min(measure, event.start.getTime());
      }
    }

    measures.set(node, measure);
  }

  return (left, right) =>
    sign * ((measures.get(left) ?? 0) - (measures.get(right) ?? 0));
}

/**
 * The events' most common color, first met on ties; none if uncolored.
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
 * A group's color: its key's in the scheme, else the one most of its events share.
 */
function getGroupColor(
  group: EventGroupNode,
  colors: ReadonlyMap<string, string> | undefined,
): string | undefined {
  return (
    (group.key === null ? undefined : colors?.get(group.key)) ??
    getDominantColor(group.events)
  );
}
