import { useCallback } from "react";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { PendingContents } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { TimelineBar } from "../../../../components/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
} from "../../../../layout-timeline.types";
import type { EventLabel } from "../../../use-event-label/use-event-label.types";
import type { UseGanttEventsResult } from "./use-gantt-events.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what a timeline lays groups out with: the groups to place, each one's row, an open leaf's events, and an event's bar.
 */
export function useGanttEvents(): UseGanttEventsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Adds the group's row under its parent; a nested row `<id>:children` or `<id>:events` is where its level or events draw, or placeholder rows while they load.
  const placeGroupRow = useCallback(
    (
      group: PendingGroup,
      layout: RowLayout,
      waiting: null | PendingContents,
    ): { nestedId: string; row: PendingGroup["parent"] } => {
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

      if (waiting !== null) {
        // A loop rather than a mapping callback keeps the call stacks shallow.
        for (let index = 0; index < waiting.count; index += 1) {
          const id = `${loaded.id}:placeholder:${String(index)}`;

          row.children.push({ children: [], id, title: "" });
          layout.placeholders.add(id);
        }
      } else if (!loaded.hasChildren || loaded.children === null) {
        row.children.push({ children: [], id: nestedId, title: "" });
      }

      return { nestedId, row };
    },
    [],
  );
  // The events an open leaf group has read: none until its page comes in, and none once it is closed, whatever was kept.
  const readLeafEvents = useCallback(
    (
      group: LoadedGroup,
      expanded: ReadonlySet<string>,
    ): readonly CalendarEventRecord[] =>
      expanded.has(group.id) ? (group.events?.events ?? []) : [],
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
      groups: readonly LoadedGroup[],
      parent: PendingGroup["parent"],
    ): PendingGroup[] => {
      const pending: PendingGroup[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const group of groups.toReversed()) {
        pending.push({ group, parent });
      }

      return pending;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { placeGroupRow, readLeafEvents, toGanttEvent, toPending };
}
