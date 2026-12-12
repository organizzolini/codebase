import { createElement, useCallback } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useEventLabel } from "../../../../../../events/use-event-label/use-event-label";
import { useTableGroupRow } from "../../../../../../layout-database-table/use-table-group-row/use-table-group-row";
import { useEventGroups } from "../../../../../../query-data/use-event-groups/use-event-groups";
import { useUngroupedRows } from "../use-ungrouped-rows/use-ungrouped-rows";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
  TimelineRows,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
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
  const { buildEventGroups, orderEventGroups } = useEventGroups();

  // 🏗 Setup

  // 💪 Handlers
  const toTimelineRows = useCallback(
    (
      events: readonly CalendarEventRecord[],
      grouping: readonly EventGroupLevelInput[],
      options: Readonly<TimelineRowsOptions>,
    ): TimelineRows => {
      const { fields, groupOrder, tagColors } = options;

      if (grouping.length === 0) {
        return toUngroupedRows(events);
      }

      const sorted = orderEventGroups(
        buildEventGroups(events, grouping, fields),
        groupOrder,
      );
      const layout: RowLayout = {
        colors:
          tagColors === undefined
            ? new Map()
            : createNodeColors(sorted, tagColors),
        counts: new Map(),
        groups: new Map(),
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
        const row = placeGroupRow(group, layout);

        if (group.node.children.length === 0) {
          // A leaf group's events go on a row of their own beneath its row.
          const eventsRow = addEventsRow(row);

          for (const record of group.node.events) {
            bars.push(
              toGanttEvent(record, eventsRow.id, getEventLabel(record)),
            );
          }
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
    [buildEventGroups, orderEventGroups],
  );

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
 * Adds the group's own row under its parent, noting its events; a row with nothing nested stays a plain row.
 */
function placeGroupRow(
  group: PendingGroup,
  layout: RowLayout,
): PendingGroup["parent"] {
  const { node, parent } = group;
  const row = { children: [], id: node.id };

  parent.children.push({ ...row, title: node.label });
  layout.counts.set(node.id, node.count);
  layout.groups.set(node.id, {
    color: layout.colors.get(node.id),
    fallback: node.key === null,
    key: node.key,
    level: node.level,
  });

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
  const pending: PendingGroup[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes.toReversed()) {
    pending.push({ node, parent });
  }

  return pending;
}
