import { DERIVED_GROUP_ICONS } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";

import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableGroupsResult } from "./use-table-groups.types";

// 🧩 Hook

/**
 * Names the icon of each grouping level's field, and keeps the groups the API listed.
 */
export function useTableGroups(): UseTableGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getLevelIcons, keepListedGroups };
}

// 🔏 Private Functions

/**
 * The icon of each grouping level's field, for a derived field such as a period.
 */
function getLevelIcons(levelsKey: string): (string | undefined)[] {
  const derived = new Map(Object.entries(DERIVED_GROUP_ICONS));
  const icons: (string | undefined)[] = [];

  for (const field of levelsKey === "" ? [] : levelsKey.split("|")) {
    icons.push(derived.get(field));
  }

  return icons;
}

/**
 * Every group the API listed, at every level, by id, with the count it gave.
 */
function indexListedCounts(
  listed: readonly GroupOrder[],
): Map<string, number | undefined> {
  const counts = new Map<string, number | undefined>();
  const queue = [...listed];

  // A loop rather than recursion keeps the stack flat however deep it goes.
  for (let entry = queue.shift(); entry !== undefined; entry = queue.shift()) {
    counts.set(entry.id, entry.count);
    queue.push(...(entry.children ?? []));
  }

  return counts;
}

/**
 * The groups the API listed on the page, each with the API's count; one its list lacks belongs to another page.
 */
function keepListedGroups(
  groups: readonly EventGroupNode[],
  listed: null | readonly GroupOrder[] | undefined,
): EventGroupNode[] {
  if (listed === null || listed === undefined) {
    return [...groups];
  }

  const counts = indexListedCounts(listed);
  const kept = groups.filter((node) => counts.has(node.id));
  const pending = [...kept];

  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    node.count = counts.get(node.id) ?? node.count;
    pending.push(...node.children);
  }

  return kept;
}
