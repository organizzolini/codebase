import type { TableRowModel } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LoadedGroup,
  PageData,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
 * The groups loaded as the nodes the table's rows and colors read, indexed by id; a group whose children are unloaded has none.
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
 * The table's rows, depth first: each group loaded, then what is open beneath it, and a row to show more where pages are left.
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
 * A group's next level as pending items, with a row to show more when pages are left; none until the level is loaded.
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
