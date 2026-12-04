import { useMemo } from "react";

import { useEventLabel } from "../../events/use-event-label/use-event-label";

import type {
  PendingGroup,
  RowLayout,
  TimelineBar,
  TimelineGroup,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseRowLayoutResult } from "./use-row-layout.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lays timeline group rows out: the rows of a group, its events' bars, and the groups still to place.
 */
export function useRowLayout(): UseRowLayoutResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Adds a row of events to a group. */
    const addEventsRow = (row: PendingGroup["parent"]): { id: string } => {
      const id = `${row.id}:events`;

      row.children.push({ children: [], id, title: "" });

      return { id };
    };
    const toGanttEvent = (
      record: CalendarEventRecord,
      rowId: string,
    ): GanttEvent<TimelineBar> => {
      return {
        data: { names: [getEventLabel(record).name], records: [record] },
        end: record.end,
        id: `${rowId}|${record.id}`,
        readOnly: true,
        resourceId: rowId,
        start: record.start,
        title: getEventLabel(record).glyphs,
        ...(record.color === null ? {} : { color: record.color }),
      };
    };
    /** Turns a group into a timeline group. */
    const toTimelineGroup = (
      node: EventGroupNode,
      index: number,
      colors: ReadonlyMap<string, string> | undefined,
    ): TimelineGroup => {
      const last = index === node.path.length - 1;

      return {
        color: colors?.get(node.id),
        fallback: last && node.key === null,
        key: last ? node.key : null,
        level: node.level,
      };
    };
    const placeGroupRows = (
      group: PendingGroup,
      layout: RowLayout,
    ): PendingGroup["parent"] => {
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
    };
    const toLeafBars = (
      row: PendingGroup["parent"],
      events: readonly CalendarEventRecord[],
    ): GanttEvent<TimelineBar>[] => {
      const eventsRow = addEventsRow(row);
      const bars: GanttEvent<TimelineBar>[] = [];

      for (const record of events) {
        bars.push(toGanttEvent(record, eventsRow.id));
      }

      return bars;
    };
    const toPending = (
      nodes: readonly EventGroupNode[],
      parent: PendingGroup["parent"],
    ): PendingGroup[] => {
      return nodes.toReversed().map((node) => ({ node, parent }));
    };

    return { placeGroupRows, toGanttEvent, toLeafBars, toPending };
  }, [getEventLabel]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
