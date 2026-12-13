import { createElement, useCallback } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useEventLabel } from "../../../../../../events/use-event-label/use-event-label";
import { useTableGroupRow } from "../../../../../../layout-database-table/use-table-group-row/use-table-group-row";
import { useEventColors } from "../../../../../../query-data/use-event-colors/use-event-colors";
import { useUngroupedRows } from "../use-ungrouped-rows/use-ungrouped-rows";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
  TimelineRows,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { LoadedGroup } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type {
  TimelineLoaded,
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
 * Gives what the timeline draws: its rows and bars, and the count column.
 */
export function useTimeline(): UseTimelineResult {
  // 🪝 Hooks
  const { toUngroupedRows } = useUngroupedRows();
  const { createNodeColors } = useTableGroupRow();
  const { getEventLabel } = useEventLabel();
  const { colorEvents } = useEventColors();

  // 🏗 Setup

  // 💪 Handlers
  const toTimelineRows = useCallback(
    (
      { events, expanded, groups, isGrouped }: Readonly<TimelineLoaded>,
      { colorOf, tagColors }: Readonly<TimelineRowsOptions>,
    ): TimelineRows => {
      if (!isGrouped) {
        return toUngroupedRows(events);
      }

      const loadedGroups = groups ?? [];
      const layout: RowLayout = {
        colors:
          tagColors === undefined
            ? new Map()
            : createNodeColors(loadedGroups, tagColors),
        counts: new Map(),
        groups: new Map(),
      };
      const resources: GanttResource[] = [];
      const bars: GanttEvent<TimelineBar>[] = [];
      // Depth first without recursion, so the stack stays flat.
      const pending = toPending(loadedGroups, { children: resources, id: "" });

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { group } = item;
        const placed = placeGroupRow(item, layout);

        if (group.children !== null) {
          pending.push(...toPending(group.children, placed.row));
        }

        if (!group.hasChildren) {
          // A leaf group's events are drawn on the row beneath it, once read.
          for (const record of colorEvents(
            readLeafEvents(group, expanded),
            colorOf !== undefined,
            colorOf,
          )) {
            bars.push(
              toGanttEvent(record, placed.nestedId, getEventLabel(record)),
            );
          }
        }
      }

      return {
        counts: layout.counts,
        events: bars,
        groups: layout.groups,
        resources,
      };
    },
    [colorEvents, createNodeColors],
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
 * Adds the group's own row under its parent, and a row beneath it with no name or count: where a leaf's events are drawn, or what a group not yet opened will open into.
 */
function placeGroupRow(
  group: PendingGroup,
  layout: RowLayout,
): { nestedId: string; row: PendingGroup["parent"] } {
  const { group: loaded, parent } = group;
  const row: PendingGroup["parent"] = { children: [], id: loaded.id };
  const nestedId = `${loaded.id}:${loaded.hasChildren ? "children" : "events"}`;

  parent.children.push({ ...row, title: loaded.label });
  layout.counts.set(loaded.id, loaded.count);
  layout.groups.set(loaded.id, {
    color: layout.colors.get(loaded.id),
    fallback: loaded.key === null,
    key: loaded.key,
    level: loaded.level,
  });

  if (!loaded.hasChildren || loaded.children === null) {
    row.children.push({ children: [], id: nestedId, title: "" });
  }

  return { nestedId, row };
}

/**
 * The events an open leaf group has read: none until its page comes in, and none once it is closed, whatever was kept.
 */
function readLeafEvents(
  group: LoadedGroup,
  expanded: ReadonlySet<string>,
): readonly CalendarEventRecord[] {
  return expanded.has(group.id) ? (group.events?.events ?? []) : [];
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
  groups: readonly LoadedGroup[],
  parent: PendingGroup["parent"],
): PendingGroup[] {
  const pending: PendingGroup[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const group of groups.toReversed()) {
    pending.push({ group, parent });
  }

  return pending;
}
