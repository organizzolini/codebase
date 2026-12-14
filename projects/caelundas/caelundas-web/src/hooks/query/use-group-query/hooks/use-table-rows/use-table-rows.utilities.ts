import { DEFAULT_PAGE_SIZE } from "../../../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import {
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import type {
  TableColumn,
  TableRowModel,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LoadedGroup,
  PageData,
  PageQuery,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../../../query-data/use-group-levels/use-group-levels.types";
import type { Pending } from "./use-table-rows.types";

// 🌎 Public Functions

/**
 * The id and level of every group loaded, at every level, in the order of the tree.
 */
export function listLoadedGroups(groups: readonly LoadedGroup[]): {
  ids: string[];
  levels: number[];
} {
  const ids: string[] = [];
  const levels: number[] = [];
  const pending = [...groups].toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    ids.push(group.id);
    levels.push(group.level);
    pending.push(...(group.children ?? []).toReversed());
  }

  return { ids, levels };
}

/**
 * The groups loaded as the nodes the table's group rows and colors read, each indexed by its id; a group whose children are not loaded has none.
 */
export function toGroupNodes(groups: readonly LoadedGroup[]): {
  index: ReadonlyMap<string, EventGroupNode>;
  roots: EventGroupNode[];
} {
  const index = new Map<string, EventGroupNode>();
  const roots: EventGroupNode[] = [];
  const pending = groups.map((group) => ({ group, into: roots })).toReversed();

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    const { group, into } = item;
    const node: EventGroupNode = {
      children: [],
      count: group.count,
      events: [],
      id: group.id,
      key: group.key ?? group.label,
      label: group.label,
      level: group.level,
      path: [group.label],
    };

    index.set(node.id, node);
    into.push(node);
    pending.push(
      ...(group.children ?? [])
        .map((child) => ({ group: child, into: node.children }))
        .toReversed(),
    );
  }

  return { index, roots };
}

/**
 * The sorts without a metric sort: the API orders groups by a metric only on the metric layouts.
 */
export function toGroupSort(
  sort: readonly QuerySortLevel[] | undefined,
): QuerySortLevel[] {
  const levels: QuerySortLevel[] = [];

  for (const level of sort ?? []) {
    if (level.sortKey !== "METRIC") {
      levels.push(level);
    }
  }

  return levels;
}

/**
 * The table's rows, depth first: each group loaded, then what is open beneath it, its next level or its events, and a row to show more of a level or a list with pages left.
 */
export function toLevelRows(
  groups: readonly LoadedGroup[],
  view: Readonly<{
    colorEvents: (
      events: readonly CalendarEventRecord[],
    ) => CalendarEventRecord[];
    expanded: ReadonlySet<string>;
    nodes: ReadonlyMap<string, EventGroupNode>;
    pages: ReadonlyMap<string, PageData>;
  }>,
): TableRowModel[] {
  const rows: TableRowModel[] = [];
  const pending: Pending[] = groups
    .map((group): Pending => ({ depth: 0, group }))
    .toReversed();

  // Depth first without recursion, so the stack stays flat.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    if ("row" in item) {
      rows.push(item.row);
      continue;
    }

    const { depth, group } = item;
    const node = view.nodes.get(group.id);
    const expanded = view.expanded.has(group.id);

    if (node === undefined) {
      continue;
    }

    rows.push({
      columnCounts: group.columnCounts ?? [],
      depth,
      expanded,
      id: group.id,
      kind: "group",
      node,
    });

    if (expanded) {
      const beneath = group.hasChildren
        ? listChildren(group, depth + 1, view.pages)
        : listEvents(group, depth + 1, view.colorEvents);

      pending.push(...beneath.toReversed());
    }
  }

  return rows;
}

// 🔏 Private Functions

/**
 * What the table's groups are read by: the days, filter, grouping, sort without a metric sort, the columns each group counts and the events read with, and the page of the top level. A table without a grouping reads nothing.
 */
export function toTableQuery(
  options: Readonly<{
    columns: readonly TableColumn[];
    days: readonly [string, string];
    filter?: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    isColored: boolean;
    page?: PageQuery | undefined;
    selected?: readonly string[] | undefined;
    sort: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const sort = toGroupSort(options.sort);

  return {
    days: options.days,
    disabled: options.grouping.length === 0,
    extras: { columns: toColumnIds(options.columns) },
    filter: toEventFilterInput(options.filter),
    grouping: toEventGroupingInput(options.grouping),
    // The first page by default, so a page strip that arrives later does not make it another read.
    page: options.page?.page ?? 1,
    pageSize: options.page?.limit ?? DEFAULT_PAGE_SIZE,
    select: toEventSelectInput(options.selected, options.isColored),
    sort: sort.length > 0 ? sort : undefined,
  };
}

/**
 * A group's next level as pending items, with a row to show more when the level has pages left; none until the level is loaded.
 */
function listChildren(
  group: LoadedGroup,
  depth: number,
  pages: ReadonlyMap<string, PageData>,
): Pending[] {
  const { children } = group;
  const level = pages.get(group.id);
  const items: Pending[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const child of children ?? []) {
    items.push({ depth, group: child });
  }

  if (children !== null && level !== undefined && level.page < level.count) {
    items.push({
      row: {
        depth,
        groupId: group.id,
        id: `${group.id}|more`,
        kind: "more",
        next: Math.min(level.limit, level.total - children.length),
        remaining: level.total - children.length,
        shown: children.length,
        total: level.total,
      },
    });
  }

  return items;
}

/**
 * A group's events as pending rows, with a row to show more when the group has pages of them left.
 */
function listEvents(
  group: LoadedGroup,
  depth: number,
  colorEvents: (
    events: readonly CalendarEventRecord[],
  ) => CalendarEventRecord[],
): Pending[] {
  const items: Pending[] = [];
  const read = group.events;

  if (read === null) {
    return items;
  }

  for (const [index, record] of colorEvents(read.events).entries()) {
    items.push({
      row: {
        depth,
        id: `${group.id}|${record.id}`,
        kind: "event",
        position: index + 1,
        record,
      },
    });
  }

  if (read.page.page < read.page.count) {
    const remaining = read.page.total - read.events.length;

    items.push({
      row: {
        depth,
        groupId: group.id,
        id: `${group.id}|more`,
        kind: "more",
        next: Math.min(read.page.limit, remaining),
        remaining,
        shown: read.events.length,
        total: read.page.total,
      },
    });
  }

  return items;
}

/**
 * The ids of the columns, in order.
 */
function toColumnIds(columns: readonly TableColumn[]): string[] {
  const ids: string[] = [];

  for (const column of columns) {
    ids.push(column.id);
  }

  return ids;
}
