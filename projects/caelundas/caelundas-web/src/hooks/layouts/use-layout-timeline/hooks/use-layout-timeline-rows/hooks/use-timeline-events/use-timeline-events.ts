import { useCallback } from "react";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type { UseTimelineEventsResult } from "./use-timeline-events.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the pieces a timeline lays groups out with: the groups still to place, each group's row, its events row, and an event's bar.
 */
export function useTimelineEvents(): UseTimelineEventsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Adds the row a leaf group's events are drawn on, beneath the group's own, with no name or count.
  const addEventsRow = useCallback(
    (row: PendingGroup["parent"]): { id: string } => {
      const id = `${row.id}:events`;

      row.children.push({ children: [], id, title: "" });

      return { id };
    },
    [],
  );
  // Adds the group's own row under its parent, noting its events; a row with nothing nested stays a plain row.
  const placeGroupRow = useCallback(
    (group: PendingGroup, layout: RowLayout): PendingGroup["parent"] => {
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
    },
    [],
  );
  // One event drawn in one row: read-only, colored as the data colors it, and carrying its record for the bar to render.
  const toGanttEvent = useCallback(
    (
      record: CalendarEventRecord,
      rowId: string,
      label: EventLabel,
    ): GanttEvent<TimelineBar> => ({
      data: { names: [label.name], records: [record] },
      end: record.end,
      id: `${rowId}|${record.id}`,
      readOnly: true,
      resourceId: rowId,
      start: record.start,
      title: label.glyphs,
      ...(record.color === null ? {} : { color: record.color }),
    }),
    [],
  );
  // The groups still to lay out under a row, the last first, so the stack pops them in order.
  const toPending = useCallback(
    (
      nodes: readonly EventGroupNode[],
      parent: PendingGroup["parent"],
    ): PendingGroup[] => {
      const pending: PendingGroup[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const node of nodes.toReversed()) {
        pending.push({ node, parent });
      }

      return pending;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { addEventsRow, placeGroupRow, toGanttEvent, toPending };
}
