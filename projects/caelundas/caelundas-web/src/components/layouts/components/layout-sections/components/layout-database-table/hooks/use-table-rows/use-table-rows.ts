import { useMemo } from "react";

import { useLevelIcons } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-level-icons/use-level-icons";
import { usePendingContents } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents";
import { listLevelKeys } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { useEventColors } from "../../../../../../hooks/use-group-colorings/hooks/use-event-colors/use-event-colors";

import type {
  CalendarEventRecord,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type { UsePendingContentsResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { TableRowModel } from "../../layout-database-table.types";
import type {
  Pending,
  UseTableRowsData,
  UseTableRowsOptions,
  UseTableRowsResult,
} from "./use-table-rows.types";

// 🧩 Hook

/**
 * The table's rows, with handlers to open, close and load more of a group: grouped, the groups its levels read; ungrouped, its page's events.
 */
export function useTableRows(
  options: UseTableRowsOptions,
  data: UseTableRowsData,
): UseTableRowsResult {
  const { colorOf, events, firstPosition, grouping } = options;
  const { levels, open } = data;
  const { dispatch, state } = open;
  const { failed, groups, loadMore, loadMoreEvents, pages } = levels;

  // 🪝 Hooks
  const { colorEvents } = useEventColors();
  const { getLevelIcons } = useLevelIcons();
  const { getPendingContents } = usePendingContents();

  // 🏗 Setup
  const levelsKey = listLevelKeys(grouping)
    .map((level) => (level.length === 1 ? level[0] : ""))
    .join("|");
  const levelIcons = useMemo(
    () => getLevelIcons(levelsKey),
    [getLevelIcons, levelsKey],
  );
  const rows = useMemo(
    () =>
      grouping.levels.length === 0
        ? toFlatRows(events, firstPosition)
        : toLevelRows(groups ?? [], {
            colorEvents: (list) =>
              colorEvents(list, colorOf !== undefined, colorOf),
            expanded: state.expanded,
            failed,
            getPendingContents,
            pages,
          }),
    [
      colorEvents,
      colorOf,
      events,
      failed,
      firstPosition,
      getPendingContents,
      groups,
      grouping.levels.length,
      pages,
      state.expanded,
    ],
  );

  // 💪 Handlers
  const handlers = useMemo(
    () => ({
      // A list that is a level of groups pages the groups; any other is a group's events.
      more: (listId: string) => {
        const read = pages.has(listId) ? loadMore : loadMoreEvents;
        read(listId);
      },
      toggle: (id: string) => {
        dispatch({ id, type: "toggle" });
      },
    }),
    [dispatch, loadMore, loadMoreEvents, pages],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { levelIcons, more: handlers.more, rows, toggle: handlers.toggle };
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
        next: Math.min(level.size, level.total - children.length),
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
        next: Math.min(read.page.size, remaining),
        remaining,
        shown: read.events.length,
        total: read.page.total,
      },
    });
  }

  return items;
}

/**
 * The rows of a table that is not grouped: its page's events, numbered from where the page starts.
 */
function toFlatRows(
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
 * The table's rows, depth first: each group loaded, then what is open beneath it, and a row to show more where pages are left.
 */
function toLevelRows(
  groups: readonly LoadedGroup[],
  view: Readonly<{
    colorEvents: (
      events: readonly CalendarEventRecord[],
    ) => CalendarEventRecord[];
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
    getPendingContents: UsePendingContentsResult["getPendingContents"];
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
    const waiting = view.getPendingContents(group, {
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
  };
}
