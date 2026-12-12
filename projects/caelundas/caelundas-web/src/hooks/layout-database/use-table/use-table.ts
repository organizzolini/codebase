import { useCallback } from "react";

import { COMPACT_SPAN } from "../../../components/layouts/layout-database-metrics/components/calendar-metrics-span/calendar-metrics-span.constants";
import {
  BASE_COLUMNS,
  COLUMN_WIDTH_REM,
  DEFAULT_COLUMN_IDS,
  FLAT_LIST_ID,
  NO_LIMITS,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { addCalendarDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";
import { useDurationSpan } from "../use-duration-span/use-duration-span";
import { useTableCells } from "../use-table-cells/use-table-cells";

import type {
  DayRange,
  TableColumn,
  TablePaging,
  TableRowModel,
} from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { CalendarNavigation } from "../../layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { UseTableResult } from "./use-table.types";

// 🧩 Hook

/**
 * Gives the table functions.
 */
export function useTable(): UseTableResult {
  // 🪝 Hooks
  const { formatCalendarDate, getRangeDates, shiftDayRange, toTodayRange } =
    useCalendarDays();
  const { formatDurationSpan } = useDurationSpan();
  const {
    formatCellTime,
    getTagCellEntries,
    getTagCellText,
    isPositionColumn,
    isTimeColumn,
  } = useTableCells();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * What the toolbar calls on the table: the days it lists, stepped forward or back, and the range that holds today.
   */
  const createTableNavigation = useCallback(
    (
      context: Readonly<{
        anchor: Date;
        lastDay?: string | undefined;
        onRangeChange?: ((range: DateRangeValue) => void) | undefined;
        timeZone: string;
      }>,
    ): CalendarNavigation => {
      const { anchor, lastDay, onRangeChange, timeZone } = context;
      const { first, last } = getRangeDates(anchor, lastDay);
      const apply = (range: { first: string; last: string }): void => {
        onRangeChange?.({ from: range.first, to: range.last });
      };

      return {
        next: () => {
          apply(shiftDayRange({ first, last }, 1));
        },
        prev: () => {
          apply(shiftDayRange({ first, last }, -1));
        },
        title: `${first} – ${last}`,
        today: () => {
          apply(
            toTodayRange(
              { first, last },
              formatCalendarDate(new Date(), timeZone),
            ),
          );
        },
      };
    },
    [formatCalendarDate, getRangeDates, shiftDayRange, toTodayRange],
  );

  /**
   * How long an event lasts as its largest units, or "Instant" when it lasts no time.
   */
  const formatEventDuration = useCallback(
    (record: CalendarEventRecord): string =>
      record.durationMinutes === 0
        ? "Instant"
        : formatDurationSpan(record.durationMinutes, COMPACT_SPAN),
    [formatDurationSpan],
  );

  /**
   * What a column's cell shows for an event: its name, a time, or the tags it has beneath the column's tag.
   */
  const getCellText = useCallback(
    (
      record: CalendarEventRecord,
      column: TableColumn,
      timeZone: string,
    ): string => {
      if (column.kind === "name") {
        return record.name;
      }

      if (column.kind === "group" || column.kind === "number") {
        return "";
      }

      if (column.kind === "tag") {
        return getTagCellText(record, column.prefix ?? "");
      }

      if (column.kind === "duration") {
        return formatEventDuration(record);
      }

      return formatCellTime(
        column.kind === "start" ? record.start : record.end,
        timeZone,
      );
    },
    [formatCellTime, formatEventDuration, getTagCellText],
  );

  /**
   * The day the table lists an event under, and whether it was already under way, or `null` if no day lists it.
   */
  const getDayListing = useCallback(
    (
      record: CalendarEventRecord,
      range: DayRange,
    ): null | { day: string; ongoing: boolean } => {
      const { from, through, timeZone } = range;
      const startDay = formatCalendarDate(record.start, timeZone);
      // An end is not part of the event, so one ending at midnight does not
      // reach into the day that midnight begins.
      const ongoing =
        startDay < from &&
        formatCalendarDate(new Date(record.end.getTime() - 1), timeZone) >=
          from;
      const day = ongoing ? from : startDay;

      return day >= from && day < through ? { day, ongoing } : null;
    },
    [formatCalendarDate],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createTableNavigation,
    formatCellTime,
    formatEventDuration,
    getCellText,
    getColumnWidth,
    getDayListing,
    getDayRange,
    getTableWidth,
    getTagCellEntries,
    isPositionColumn,
    isTimeColumn,
    resolveColumns,
    toTableRows,
  };
}

// 🔏 Private Functions

/**
 * Adds a list's first events as rows up to its limit, then a row to show more.
 */
function appendEvents(
  rows: TableRowModel[],
  list: Readonly<{
    depth: number;
    events: readonly CalendarEventRecord[];
    listId: string;
    paging: Readonly<TablePaging>;
    total?: number;
  }>,
): void {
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
}

/**
 * The column an id names: a base column, a tag root, or a tag with tags beneath it.
 */
function findColumn(
  id: string,
  fields: readonly EventGroupField[],
): TableColumn | undefined {
  const base = BASE_COLUMNS.find((column) => column.id === id);

  if (base !== undefined) {
    return base;
  }

  for (const field of fields) {
    if (field.id === id) {
      return { id, kind: "tag", label: field.label, prefix: field.label };
    }

    const node = field.nodes.find((candidate) => candidate.id === id);

    if (node !== undefined) {
      // A node's path starts beneath its root, an event tag's path at it.
      return {
        id,
        kind: "tag",
        label: [field.label, ...node.path.split(" / ")].join(" › "),
        name: node.name,
        prefix: `${field.label} / ${node.path}`,
      };
    }
  }

  return undefined;
}

/**
 * A column's width as a CSS length.
 */
function getColumnWidth(column: TableColumn): string {
  return `${String(COLUMN_WIDTH_REM[column.kind])}rem`;
}

/**
 * The range of days from one day through another, one day when no last day is given.
 */
function getDayRange(
  from: string,
  timeZone: string,
  lastDay: string = from,
): DayRange {
  return { from, through: addCalendarDays(lastDay, 1), timeZone };
}

/**
 * How many events a list shows: all of the table's own page, a group's loaded pages.
 */
function getListLimit(
  listId: string,
  count: number,
  limits: ReadonlyMap<string, number>,
): number {
  return listId === FLAT_LIST_ID
    ? count
    : Math.max(DEFAULT_PAGE_SIZE, limits.get(listId) ?? 0);
}

/**
 * The width of the table, the whole of its room or the columns' widths together if more.
 */
function getTableWidth(columns: readonly TableColumn[]): string {
  const total = columns.reduce(
    (sum, column) => sum + COLUMN_WIDTH_REM[column.kind],
    0,
  );

  return `max(100%, ${String(total)}rem)`;
}

/**
 * The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
 */
function resolveColumns(
  ids: readonly string[] | undefined,
  fields: readonly EventGroupField[],
): TableColumn[] {
  const columns: TableColumn[] = [];

  for (const id of ids === undefined || ids.length === 0
    ? DEFAULT_COLUMN_IDS
    : ids) {
    const column = findColumn(id, fields);

    if (column !== undefined && !columns.some((one) => one.id === id)) {
      columns.push(column);
    }
  }

  return columns;
}

/**
 * The table's rows, depth first: each group, then what is open beneath it, a page of each group's events.
 */
function toTableRows(
  groups: readonly EventGroupNode[],
  events: readonly CalendarEventRecord[],
  view: Readonly<
    TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
  >,
): TableRowModel[] {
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
        total: node.count,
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
}
