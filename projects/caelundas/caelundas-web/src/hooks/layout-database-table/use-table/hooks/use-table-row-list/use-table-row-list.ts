import { useCallback } from "react";

import {
  FLAT_LIST_ID,
  NO_LIMITS,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";
import { DEFAULT_PAGE_SIZE } from "../../../../../components/querying/query-bar/components/page-strip/page-strip.constants";

import type {
  TablePaging,
  TableRowModel,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseTableRowListInput,
  UseTableRowListResult,
} from "./use-table-row-list.types";

// 🧩 Hook

/**
 * Lists the table's rows, depth first: each group, then what is open beneath it, a page of each group's events.
 */
export function useTableRowList(
  input: Readonly<UseTableRowListInput>,
): UseTableRowListResult {
  // 🪝 Hooks
  const { compareByStart, getListLimit } = input;

  // 🏗 Setup
  // Adds a list's first events as rows up to its limit, then a row to show more.
  const appendEvents = useCallback(
    (
      rows: TableRowModel[],
      list: Readonly<{
        depth: number;
        events: readonly CalendarEventRecord[];
        listId: string;
        paging: Readonly<TablePaging>;
        total?: number;
      }>,
    ): void => {
      const { firstPosition = 1, limits = NO_LIMITS } = list.paging;
      const isFlat = list.listId === FLAT_LIST_ID;
      const total = list.total ?? list.events.length;
      const limit = getListLimit(list.listId, list.events.length, limits);

      for (const [index, record] of list.events.slice(0, limit).entries()) {
        rows.push({
          depth: list.depth,
          id: isFlat ? record.id : `${list.listId}|${record.id}`,
          kind: "event",
          position: (isFlat ? firstPosition : 1) + index,
          record,
        });
      }

      if (total > limit) {
        rows.push({
          depth: list.depth,
          groupId: list.listId,
          id: `${list.listId}|more`,
          kind: "more",
          next: Math.min(DEFAULT_PAGE_SIZE, total - limit),
          remaining: total - limit,
          shown: limit,
          total,
        });
      }
    },
    [getListLimit],
  );

  // Adds each group as a row, depth first, and what is open beneath it: its events, or its subgroups in turn.
  const appendGroups = useCallback(
    (
      rows: TableRowModel[],
      groups: readonly EventGroupNode[],
      view: Readonly<
        TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
      >,
    ): void => {
      // Depth first without recursion, so the stack stays flat.
      const pending: { depth: number; node: EventGroupNode }[] = [];

      for (const node of groups.toReversed()) {
        pending.push({ depth: 0, node });
      }

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { depth, node } = item;
        const expanded = view.expanded.has(node.id);

        rows.push({ depth, expanded, id: node.id, kind: "group", node });

        if (expanded && node.children.length === 0) {
          appendEvents(rows, {
            depth: depth + 1,
            events: node.events,
            listId: node.id,
            paging: view,
            total: node.count,
          });
        } else if (expanded) {
          for (const child of node.children.toReversed()) {
            pending.push({ depth: depth + 1, node: child });
          }
        }
      }
    },
    [appendEvents],
  );

  // The table's rows, depth first: each group, then what is open beneath it, a page of each group's events.
  const toTableRows = useCallback(
    (
      groups: readonly EventGroupNode[],
      events: readonly CalendarEventRecord[],
      view: Readonly<
        TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
      >,
    ): TableRowModel[] => {
      const rows: TableRowModel[] = [];

      if (groups.length === 0) {
        appendEvents(rows, {
          depth: 0,
          events:
            view.isOrdered === true ? events : events.toSorted(compareByStart),
          listId: FLAT_LIST_ID,
          paging: view,
        });
      } else {
        appendGroups(rows, groups, view);
      }

      return rows;
    },
    [appendEvents, appendGroups, compareByStart],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { appendEvents, appendGroups, toTableRows };
}
