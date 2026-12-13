import { createElement, useCallback } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useEventLabel } from "../../../../../../events/use-event-label/use-event-label";
import { useTableGroupRow } from "../../../../../../layout-database-table/use-table-group-row/use-table-group-row";
import { useEventGroups } from "../../../../../../query-data/use-event-groups/use-event-groups";
import { useTimelineEvents } from "../use-timeline-events/use-timeline-events";
import { useUngroupedRows } from "../use-ungrouped-rows/use-ungrouped-rows";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  RowLayout,
  TimelineRows,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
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
  const { addEventsRow, placeGroupRow, toGanttEvent, toPending } =
    useTimelineEvents();

  // 🏗 Setup
  // The tree panel's one extra column: how many distinct events each row holds.
  const toCountColumns = useCallback(
    (counts: ReadonlyMap<string, number>): GanttColumn[] => [
      {
        align: "end",
        id: "events",
        render: (context) => {
          const count = counts.get(context.resource.id);

          return count === undefined
            ? undefined
            : createElement(
                "span",
                { className: COUNT_PILL_CLASS_NAME },
                count,
              );
        },
        title: "Events",
        width: COUNT_COLUMN_WIDTH,
      },
    ],
    [],
  );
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
    [
      addEventsRow,
      buildEventGroups,
      createNodeColors,
      getEventLabel,
      orderEventGroups,
      placeGroupRow,
      toGanttEvent,
      toPending,
      toUngroupedRows,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toCountColumns,
    toTimelineRows,
  };
}
