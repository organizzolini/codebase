import { DERIVED_GROUP_ICONS } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import { useTableCells } from "../use-table-cells/use-table-cells";

import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableGroupsResult } from "./use-table-groups.types";

// 🧩 Hook

/**
 * Counts each group's distinct column values, lists its ids, levels and first path, and keeps the groups the API listed.
 */
export function useTableGroups(): UseTableGroupsResult {
  // 🪝 Hooks
  const { formatCellTime, getTagCellEntries, isPositionColumn } =
    useTableCells();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * How many distinct values a column has among a group's events: its own count for the name column, none for the group column.
   */
  function countGroupValues(
    node: EventGroupNode,
    column: TableColumn,
    timeZone: string,
  ): number {
    if (isPositionColumn(column)) {
      return 0;
    }

    if (column.kind === "name") {
      return node.count;
    }

    const values = new Set<string>();

    // Loops rather than mapping callbacks keep the call stacks shallow.
    for (const record of node.events) {
      addCellValues(values, record, { column, timeZone });
    }

    values.delete("");

    return values.size;
  }

  /**
   * How many distinct values a group's row says for each column, in the columns' order.
   */
  function getGroupCounts(
    node: EventGroupNode,
    columns: readonly TableColumn[],
    timeZone: string,
  ): number[] {
    const counts: number[] = [];

    for (const column of columns) {
      counts.push(countGroupValues(node, column, timeZone));
    }

    return counts;
  }

  /**
   * Adds what one event shows in a column to a set: its start or end time, or the tags beneath a tag column's path.
   */
  function addCellValues(
    values: Set<string>,
    record: CalendarEventRecord,
    cell: Readonly<{ column: TableColumn; timeZone: string }>,
  ): void {
    const { column, timeZone } = cell;

    if (column.kind === "tag") {
      for (const entry of getTagCellEntries(record, column.prefix ?? "")) {
        values.add(entry.label);
      }

      return;
    }

    values.add(
      column.kind === "duration"
        ? String(record.durationMinutes)
        : formatCellTime(
            column.kind === "start" ? record.start : record.end,
            timeZone,
          ),
    );
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countGroupValues,
    getGroupCounts,
    getLevelIcons,
    keepListedGroups,
    listFirstPath,
    listGroupIds,
    listGroupLevels,
    toResetKey,
  };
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

/**
 * The ids of the first path through the groups: the first group at each level, down its first branch to the first leaf group.
 */
function listFirstPath(groups: readonly EventGroupNode[]): string[] {
  const path: string[] = [];

  for (let node = groups[0]; node !== undefined; node = node.children[0]) {
    path.push(node.id);
  }

  return path;
}

/**
 * Every group's id and level, sorted by id.
 */
function listGroupEntries(
  groups: readonly EventGroupNode[],
): { id: string; level: number }[] {
  const entries: { id: string; level: number }[] = [];
  const pending = [...groups];

  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    entries.push({ id: node.id, level: node.level });
    pending.push(...node.children);
  }

  return entries.toSorted((left, right) =>
    left.id < right.id ? -1 : left.id > right.id ? 1 : 0,
  );
}

/**
 * The id of every group of the tree, at every level, sorted.
 */
function listGroupIds(groups: readonly EventGroupNode[]): string[] {
  return listGroupEntries(groups).map((entry) => entry.id);
}

/**
 * The level of every group of the tree, in the order of their sorted ids.
 */
function listGroupLevels(groups: readonly EventGroupNode[]): number[] {
  return listGroupEntries(groups).map((entry) => entry.level);
}

/**
 * The table's data by value, so the pages loaded stay when the same data is made anew.
 */
function toResetKey(
  data: Readonly<{
    anchor: Date;
    first: string;
    grouping: unknown;
    idsKey: string;
    last: string;
    listed: readonly CalendarEventRecord[];
    sort: unknown;
    timeZone: string;
  }>,
): string {
  return [
    data.anchor.getTime(),
    data.first,
    data.last,
    data.timeZone,
    data.listed.length,
    data.listed[0]?.id,
    data.listed.at(-1)?.id,
    JSON.stringify(data.grouping),
    JSON.stringify(data.sort),
    data.idsKey,
  ].join("|");
}
