import { useCallback } from "react";

import { ALL_TAGS_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";

import { useArrangeEventGroups } from "./hooks/use-arrange-event-groups/use-arrange-event-groups";
import { useBuildEventGroups } from "./hooks/use-build-event-groups/use-build-event-groups";

import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  CalendarGroupOptions,
  UseEventGroupsResult,
} from "./use-event-groups.types";

// 🧩 Hook

/**
 * Gives a group tree: its building from events, ordered as the API listed its groups or as the calendar orders and colors them.
 */
export function useEventGroups(): UseEventGroupsResult {
  // 🪝 Hooks
  const { buildEventGroups } = useBuildEventGroups();
  const { arrangeEventGroups } = useArrangeEventGroups();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Builds a cell's group tree, ordered as the calendar does, and colored.
   */
  const buildCalendarGroups = useCallback(
    (
      events: readonly CalendarEventRecord[],
      grouping: readonly EventGroupLevelInput[],
      options: Readonly<CalendarGroupOptions>,
    ): EventGroupNode[] => {
      const { aggregates, colors, fields, isSorted, roots } = options;
      const [first] = grouping;
      const places = new Map<CalendarEventRecord, number>();

      for (const [index, event] of events.entries()) {
        places.set(event, index);
      }

      return arrangeEventGroups(buildEventGroups(events, grouping, fields), {
        aggregates,
        colors,
        isDefault: first?.field === ALL_TAGS_FIELD && first.depth === undefined,
        isSorted,
        places,
        roots,
      });
    },
    [arrangeEventGroups, buildEventGroups],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildCalendarGroups, buildEventGroups, orderEventGroups };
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
