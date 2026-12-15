import { useEventLabel } from "../../../../../../../../../../hooks/use-event-label/use-event-label";
import { ALL_EVENTS_ROW } from "../../../../../../../../layout-timeline.constants";

import type { EventLabel } from "../../../../../../../../../../hooks/use-event-label/use-event-label.types";
import type { CalendarEventRecord } from "../../../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { TimelineBar } from "../../../../../../../../components/event-timeline/event-timeline.types";
import type { TimelineRows } from "../../../../../../../../layout-timeline.types";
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

  // 💪 Handlers
  /**
   * Every event on the one row an ungrouped timeline has.
   */
  function toUngroupedRows(
    events: readonly CalendarEventRecord[],
  ): TimelineRows {
    const bars: GanttEvent<TimelineBar>[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const record of events) {
      bars.push(toGanttEvent(record, ALL_EVENTS_ROW.id, getEventLabel(record)));
    }

    return {
      counts: new Map([[ALL_EVENTS_ROW.id, events.length]]),
      events: bars,
      groups: new Map(),
      resources: [{ ...ALL_EVENTS_ROW }],
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { toUngroupedRows };
}

// 🔏 Private Functions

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
