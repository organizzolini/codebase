import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseOrderEventGroupsResult } from "./use-order-event-groups.types";

// 🧩 Hook

/**
 * Gives how a group tree is ordered: each level as the API listed its groups.
 */
export function useOrderEventGroups(): UseOrderEventGroupsResult {
  // 🎁 Result
  return { orderEventGroups };
}

// 🔏 Private Functions

/**
 * Orders each level of a group tree by the API's order, by id; unlisted groups go last.
 */
function orderEventGroups(
  nodes: EventGroupNode[],
  order: null | readonly GroupOrder[] | undefined,
): EventGroupNode[] {
  if (order === undefined || order === null) {
    return nodes;
  }

  const places = new Map<string, number>();
  const queue = [...order];

  // A loop rather than recursion keeps the stack flat however deep it goes.
  for (let entry = queue.shift(); entry !== undefined; entry = queue.shift()) {
    places.set(entry.id, places.size);
    queue.push(...(entry.children ?? []));
  }

  const compare = (left: EventGroupNode, right: EventGroupNode): number =>
    (places.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
    (places.get(right.id) ?? Number.MAX_SAFE_INTEGER);
  const sorted = nodes.toSorted(compare);
  const pending = [...sorted];

  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    node.children = node.children.toSorted(compare);
    pending.push(...node.children);
  }

  return sorted;
}
