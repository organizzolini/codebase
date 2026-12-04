import { useMemo } from "react";

import {
  FLAT_LIST_ID,
  NO_LIMITS,
  PAGE_SIZE,
} from "../../../components/calendar-display/calendar-table/calendar-table.constants";
import { useGroupRow } from "../../table-groups/use-group-row/use-group-row";

import type {
  TablePaging,
  TableRowModel,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTableModelResult } from "./use-table-model.types";

// 🧩 Hook

/**
 * Lays the table's events and groups out as the rows it draws.
 */
export function useTableModel(): UseTableModelResult {
  // 🪝 Hooks
  const { createRowColors } = useGroupRow();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Adds a list's first events as rows up to its limit, then a row to show more.
     */
    const appendEvents = (
      rows: TableRowModel[],
      list: Readonly<{
        depth: number;
        events: readonly CalendarEventRecord[];
        listId: string;
        paging: Readonly<TablePaging>;
      }>,
    ): void => {
      const {
        limit: pageSize = PAGE_SIZE,
        limits = NO_LIMITS,
        pages = 1,
      } = list.paging;
      // A list shows the pages loaded for the whole table, or as many as its own Show more row has loaded, whichever is more.
      const limit = Math.max(pageSize * pages, limits.get(list.listId) ?? 0);

      for (const [index, record] of list.events.slice(0, limit).entries()) {
        rows.push({
          depth: list.depth,
          id:
            list.listId === FLAT_LIST_ID
              ? record.id
              : `${list.listId}|${record.id}`,
          kind: "event",
          position: index + 1,
          record,
        });
      }

      if (list.events.length > limit) {
        rows.push({
          depth: list.depth,
          groupId: list.listId,
          id: `${list.listId}|more`,
          kind: "more",
          next: Math.min(pageSize, list.events.length - limit),
          remaining: list.events.length - limit,
          shown: limit,
          total: list.events.length,
        });
      }
    };
    /**
     * The table's rows, depth first: each group, then what is open beneath it, a page of each list.
     */
    const toTableRows = (
      groups: readonly EventGroupNode[],
      events: readonly CalendarEventRecord[],
      view: Readonly<
        TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
      >,
    ): TableRowModel[] => {
      const { expanded: open } = view;
      const rows: TableRowModel[] = [];

      if (groups.length === 0) {
        appendEvents(rows, {
          depth: 0,
          events:
            view.isOrdered === true
              ? events
              : events.toSorted(
                  (left, right) => left.start.getTime() - right.start.getTime(),
                ),
          listId: FLAT_LIST_ID,
          paging: view,
        });

        return rows;
      }

      // Depth first without recursion, so the stack stays flat.
      const pending = groups.map((node) => ({ depth: 0, node })).toReversed();

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { depth, node } = item;
        const expanded = open.has(node.id);

        rows.push({ depth, expanded, id: node.id, kind: "group", node });

        if (expanded && node.children.length === 0) {
          appendEvents(rows, {
            depth: depth + 1,
            events: node.events,
            listId: node.id,
            paging: view,
          });
        } else if (expanded) {
          pending.push(
            ...node.children
              .map((child) => ({ depth: depth + 1, node: child }))
              .toReversed(),
          );
        }
      }

      return rows;
    };

    return { toTableRows };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result, createRowColors };
}
