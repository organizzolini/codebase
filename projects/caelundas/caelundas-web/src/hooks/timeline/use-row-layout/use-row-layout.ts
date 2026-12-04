import { useMemo } from "react";

import { getEventLabel } from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities";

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

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Adds the row a leaf group's events are drawn on, beneath the group's own, with no name or count.
     */
    const addEventsRow = (row: PendingGroup["parent"]): { id: string } => {
      const id = `${row.id}:events`;

      row.children.push({ children: [], id, title: "" });

      return { id };
    };
    /**
     * One event drawn in one row: read-only, colored as the data colors it,
     * and carrying its record for the bar to render.
     */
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
    /**
     * What a group row knows of its group: its tag and fallback only on the last row of a deep tag's path.
     */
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
    /**
     * Finds or adds one group's path rows under its parent, noting the group's events; a row with nothing nested stays a plain row.
     */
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
    /**
     * The bars of a leaf group's events, on a row of their own beneath the group's.
     */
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
    /**
     * The groups still to lay out under a row, the last first, so the stack pops them in order.
     */
    const toPending = (
      nodes: readonly EventGroupNode[],
      parent: PendingGroup["parent"],
    ): PendingGroup[] => {
      return nodes.toReversed().map((node) => ({ node, parent }));
    };

    return { placeGroupRows, toGanttEvent, toLeafBars, toPending };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
