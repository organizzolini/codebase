import { useCallback } from "react";

import { ALL_EVENTS_ROW } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useEventLabel } from "../../../../../../events/use-event-label/use-event-label";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type { UseUngroupedRowsResult } from "./use-ungrouped-rows.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Puts every event on the one row an ungrouped timeline has, each as a read-only colored Gantt event.
 */
export function useUngroupedRows(): UseUngroupedRowsResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();

  // 🏗 Setup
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
  // Every event on the one row an ungrouped timeline has.
  const toUngroupedRows = useCallback(
    (events: readonly CalendarEventRecord[]): TimelineRows => {
      const bars: GanttEvent<TimelineBar>[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const record of events) {
        bars.push(
          toGanttEvent(record, ALL_EVENTS_ROW.id, getEventLabel(record)),
        );
      }

      return {
        counts: new Map([[ALL_EVENTS_ROW.id, events.length]]),
        events: bars,
        groups: new Map(),
        resources: [{ ...ALL_EVENTS_ROW }],
      };
    },
    [getEventLabel, toGanttEvent],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toUngroupedRows };
}
