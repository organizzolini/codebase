import { useMemo } from "react";

import { ALL_EVENTS_ROW } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.constants";
import { useEventGroups } from "../../query/use-event-groups/use-event-groups";
import { useGroupRow } from "../../table-groups/use-group-row/use-group-row";
import { useRowLayout } from "../use-row-layout/use-row-layout";

import type {
  RowLayout,
  TimelineBar,
  TimelineRows,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseTimelineRowsResult } from "./use-timeline-rows.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lays the timeline's events out as Gantt rows by a grouping and sort.
 */
export function useTimelineRows(): UseTimelineRowsResult {
  // 🪝 Hooks
  const { buildEventGroups, sortEventGroups } = useEventGroups();

  const { createNodeColors } = useGroupRow();
  const { placeGroupRows, toGanttEvent, toLeafBars, toPending } =
    useRowLayout();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Every event on the one row an ungrouped timeline has.
     */
    const toUngroupedRows = (
      events: readonly CalendarEventRecord[],
    ): TimelineRows => {
      const bars: GanttEvent<TimelineBar>[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const record of events) {
        bars.push(toGanttEvent(record, ALL_EVENTS_ROW.id));
      }

      return {
        counts: new Map([[ALL_EVENTS_ROW.id, events.length]]),
        events: bars,
        groups: new Map(),
        resources: [{ ...ALL_EVENTS_ROW }],
      };
    };
    const toTimelineRows = (
      events: readonly CalendarEventRecord[],
      grouping: EventGrouping,
      options: Readonly<{
        fields: readonly EventGroupField[];
        ranks?: TagRanks | undefined;
        sort?: readonly GroupSort[] | undefined;
        /**
         * Colors by tag id; absent when colors are off.
         */
        tagColors?: ReadonlyMap<string, string> | undefined;
      }>,
    ): TimelineRows => {
      const { fields, ranks, sort, tagColors } = options;

      if (grouping.length === 0) {
        return toUngroupedRows(events);
      }

      const sorted = sortEventGroups(
        buildEventGroups(events, grouping, fields),
        sort,
        ranks,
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
    };

    return { toTimelineRows };
  }, [
    placeGroupRows,
    toGanttEvent,
    toLeafBars,
    toPending,
    buildEventGroups,
    sortEventGroups,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
