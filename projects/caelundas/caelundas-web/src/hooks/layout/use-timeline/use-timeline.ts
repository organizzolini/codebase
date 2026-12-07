import { createElement, useCallback } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../components/layouts/timeline/timeline.constants";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { buildEventGroups } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";
import { useEventLabel } from "../../events/use-event-label/use-event-label";
import { useEventGroupTree } from "../../group-strip/use-event-group-tree/use-event-group-tree";
import { useTableGroupRow } from "../../skyfield/use-table-group-row/use-table-group-row";

import { useUngroupedRows } from "./hooks/use-ungrouped-rows/use-ungrouped-rows";

import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventLabel } from "../../../components/events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";
import type {
  PendingGroup,
  RowLayout,
  TimelineBar,
  TimelineGroup,
  TimelineRows,
} from "../../../components/layouts/timeline/timeline.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  TimelineRowsOptions,
  UseTimelineResult,
} from "./use-timeline.types";
import type {
  GanttColumn,
  GanttEvent,
  GanttResource,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the timeline draws: its rows and bars, the count column, and the visible-rows watch.
 */
export function useTimeline(): UseTimelineResult {
  // 🪝 Hooks
  const { toUngroupedRows } = useUngroupedRows();
  const { createNodeColors } = useTableGroupRow();
  const { getEventLabel } = useEventLabel();
  const { orderEventGroups } = useEventGroupTree();

  // 🏗 Setup

  // 💪 Handlers
  const toTimelineRows = useCallback(
    (
      events: readonly CalendarEventRecord[],
      grouping: readonly EventGroupLevelInput[],
      options: Readonly<TimelineRowsOptions>,
    ): TimelineRows => {
      const { facets, groupOrder, tagColors } = options;

      if (grouping.length === 0) {
        return toUngroupedRows(events);
      }

      const sorted = orderEventGroups(
        buildEventGroups(events, grouping, createEventGroupFields(facets)),
        groupOrder,
      );
      const layout: RowLayout = {
        children: new Map(),
        colors:
          tagColors === undefined
            ? undefined
            : createNodeColors(sorted, tagColors),
        counts: new Map(),
        groups: new Map(),
        members: new Map(),
      };
      const resources: GanttResource[] = [];
      const bars: GanttEvent<TimelineBar>[] = [];
      // Depth first without recursion, so the stack stays flat.
      const pending = toPending(sorted, { children: resources, id: "" });

      for (
        let group = pending.pop();
        group !== undefined;
        group = pending.pop()
      ) {
        const row = placeGroupRows(group, layout);

        if (group.node.children.length === 0) {
          bars.push(...toLeafBars(row, group.node.events));
        } else {
          pending.push(...toPending(group.node.children, row));
        }
      }

      return {
        counts: layout.counts,
        events: bars,
        groups: layout.groups,
        resources,
      };
    },
    [orderEventGroups],
  );

  /**
   * The bars of a leaf group's events, on a row of their own beneath the group's.
   */
  function toLeafBars(
    row: PendingGroup["parent"],
    events: readonly CalendarEventRecord[],
  ): GanttEvent<TimelineBar>[] {
    const eventsRow = addEventsRow(row);
    const bars: GanttEvent<TimelineBar>[] = [];

    for (const record of events) {
      bars.push(toGanttEvent(record, eventsRow.id, getEventLabel(record)));
    }

    return bars;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toCountColumns,
    toTimelineRows,
  };
}

// 🔏 Private Functions

/**
 * Adds the row a leaf group's events are drawn on, beneath the group's own, with no name or count.
 */
function addEventsRow(row: PendingGroup["parent"]): { id: string } {
  const id = `${row.id}:events`;

  row.children.push({ children: [], id, title: "" });

  return { id };
}

/**
 * Finds or adds one group's path rows under its parent, noting the group's events; a row with nothing nested stays a plain row.
 */
function placeGroupRows(
  group: PendingGroup,
  layout: RowLayout,
): PendingGroup["parent"] {
  const { node, parent } = group;
  let row = parent;

  for (const [index, name] of node.path.entries()) {
    const id = `${parent.id}/${String(node.level)}:${node.path.slice(0, index + 1).join(" / ")}`;
    const children = layout.children.get(id) ?? [];
    const ids = layout.members.get(id) ?? new Set<string>();

    if (!layout.children.has(id)) {
      row.children.push({ children, id, title: name });
      layout.children.set(id, children);
    }

    for (const record of node.events) {
      ids.add(record.id);
    }

    layout.members.set(id, ids);
    layout.counts.set(id, ids.size);
    layout.groups.set(id, toTimelineGroup(node, index, layout.colors));
    row = { children, id };
  }

  return row;
}

/**
 * The tree panel's one extra column: how many distinct events each row
 * holds.
 */
function toCountColumns(counts: ReadonlyMap<string, number>): GanttColumn[] {
  return [
    {
      align: "end",
      id: "events",
      render: (context) => {
        const count = counts.get(context.resource.id);

        return count === undefined
          ? undefined
          : createElement("span", { className: COUNT_PILL_CLASS_NAME }, count);
      },
      title: "Events",
      width: COUNT_COLUMN_WIDTH,
    },
  ];
}

/**
 * One event drawn in one row: read-only, colored as the data colors it,
 * and carrying its record for the bar to render.
 */
function toGanttEvent(
  record: CalendarEventRecord,
  rowId: string,
  label: EventLabel,
): GanttEvent<TimelineBar> {
  return {
    data: { names: [label.name], records: [record] },
    end: record.end,
    id: `${rowId}|${record.id}`,
    readOnly: true,
    resourceId: rowId,
    start: record.start,
    title: label.glyphs,
    ...(record.color === null ? {} : { color: record.color }),
  };
}

/**
 * The groups still to lay out under a row, the last first, so the stack pops them in order.
 */
function toPending(
  nodes: readonly EventGroupNode[],
  parent: PendingGroup["parent"],
): PendingGroup[] {
  return nodes.toReversed().map((node) => ({ node, parent }));
}

/**
 * What a group row knows of its group: its tag and fallback only on the last row of a deep tag's path.
 */
function toTimelineGroup(
  node: EventGroupNode,
  index: number,
  colors: ReadonlyMap<string, string> | undefined,
): TimelineGroup {
  const last = index === node.path.length - 1;

  return {
    color: colors?.get(node.id),
    fallback: last && node.key === null,
    key: last ? node.key : null,
    level: node.level,
  };
}
