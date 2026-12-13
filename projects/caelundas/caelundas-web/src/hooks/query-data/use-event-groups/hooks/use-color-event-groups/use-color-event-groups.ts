import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseColorEventGroupsResult } from "./use-color-event-groups.types";

// 🧩 Hook

/**
 * Gives how a group tree is colored: the scheme's color for a key, else its events' own.
 */
export function useColorEventGroups(): UseColorEventGroupsResult {
  // 🎁 Result
  return { colorEventGroups };
}

// 🔏 Private Functions

/**
 * Copies a tree with each group colored, a level at a time.
 */
function colorEventGroups(
  nodes: readonly EventGroupNode[],
  colors: ReadonlyMap<string, string> | undefined,
): EventGroupNode[] {
  const result: EventGroupNode[] = [];
  const pending = [{ into: result, level: nodes }];

  // A loop rather than recursion keeps the stack flat however deep it goes.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    for (const node of item.level) {
      const copy: EventGroupNode = {
        ...node,
        children: [],
        color: getGroupColor(node, colors),
      };

      item.into.push(copy);
      pending.push({ into: copy.children, level: node.children });
    }
  }

  return result;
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
