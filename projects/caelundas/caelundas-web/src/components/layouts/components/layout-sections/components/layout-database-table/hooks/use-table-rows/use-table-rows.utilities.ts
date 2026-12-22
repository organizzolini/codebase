import { getPendingContents } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { TableRowModel } from "../../layout-database-table.types";
import type { Pending } from "./use-table-rows.types";

// 🌎 Public Functions

/**
 * The rows of a table that is not grouped: its page's events, numbered from where the page starts.
 */
export function toFlatRows(
  events: readonly CalendarEventRecord[],
  firstPosition = 1,
): TableRowModel[] {
  const rows: TableRowModel[] = [];

  for (const [index, record] of events.entries()) {
    rows.push({
      depth: 0,
      id: record.id,
      kind: "event",
      position: firstPosition + index,
      record,
    });
  }

  return rows;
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
    failed: ReadonlySet<string>;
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
    const expanded = view.expanded.has(group.id);

    rows.push({
      columnCounts: group.columnCounts ?? [],
      depth,
      expanded,
      id: group.id,
      kind: "group",
      node: toGroupNode(group),
    });

    // Pending contents stand in for what is loading, until it is read or fails.
    const waiting = getPendingContents(group, {
      count: group.count,
      failed: view.failed,
      isOpen: expanded,
    });

    if (waiting !== null) {
      rows.push({
        contents: waiting.kind,
        depth: depth + 1,
        id: `${group.id}|placeholder`,
        kind: "placeholder",
      });
    }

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

/**
 * A group as the node its row reads, holding the nodes of its loaded children beneath it, which the colors walk.
 */
function toGroupNode(group: LoadedGroup): EventGroupNode {
  const root = toNode(group);
  const pending = [{ group, node: root }];

  // A queue rather than a recursion keeps the call stack flat.
  for (const { group: parent, node } of pending) {
    for (const child of parent.children ?? []) {
      const next = toNode(child);

      node.children.push(next);
      pending.push({ group: child, node: next });
    }
  }

  return root;
}

/**
 * A group as a node with no children yet.
 */
function toNode(group: LoadedGroup): EventGroupNode {
  return {
    children: [],
    count: group.count,
    events: [],
    id: group.id,
    key: group.key ?? group.label,
    label: group.label,
    level: group.level,
    path: [group.label],
  };
}
