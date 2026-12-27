import { createElement, useCallback } from "react";

import { usePendingContents } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents";
import { useEventColors } from "../../../../../../../../hooks/use-group-colorings/hooks/use-event-colors/use-event-colors";
import { useTableGroupRow } from "../../../../../layout-database-table/hooks/use-table-group-row/use-table-group-row";
import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../../layout-timeline.constants";
import { useEventLabel } from "../../../use-event-label/use-event-label";
import { useGanttEvents } from "../use-gantt-events/use-gantt-events";
import { useUngroupedRows } from "../use-ungrouped-rows/use-ungrouped-rows";

import type { TimelineBar } from "../../../../components/event-timeline/event-timeline.types";
import type {
  RowLayout,
  TimelineRows,
} from "../../../../layout-timeline.types";
import type {
  TimelineLoaded,
  TimelineRowsOptions,
  UseRowLayoutResult,
} from "./use-row-layout.types";
import type {
  GanttColumn,
  GanttEvent,
  GanttResource,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the timeline draws: its rows and bars, and the count column.
 */
export function useRowLayout(): UseRowLayoutResult {
  // 🪝 Hooks
  const { createNodeColors } = useTableGroupRow();
  const { getEventLabel } = useEventLabel();
  const { getPendingContents } = usePendingContents();
  const { colorEvents } = useEventColors();
  const { placeGroupRow, readLeafEvents, toGanttEvent, toPending } =
    useGanttEvents();
  const { toUngroupedRows } = useUngroupedRows({ toGanttEvent });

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
      { events, expanded, failed, groups, isGrouped }: Readonly<TimelineLoaded>,
      { attributeColors, colorOf }: Readonly<TimelineRowsOptions>,
    ): TimelineRows => {
      if (!isGrouped) {
        return toUngroupedRows(events);
      }

      const loadedGroups = groups ?? [];
      const layout: RowLayout = {
        colors:
          attributeColors === undefined
            ? new Map()
            : createNodeColors(loadedGroups, attributeColors),
        counts: new Map(),
        groups: new Map(),
        placeholders: new Set(),
      };
      const resources: GanttResource[] = [];
      const bars: GanttEvent<TimelineBar>[] = [];
      // Depth first without recursion, so the stack stays flat.
      const pending = toPending(loadedGroups, { children: resources, id: "" });

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { group } = item;
        // Placeholders stand in for what an open group still waits for, until it is read or fails.
        const placed = placeGroupRow(
          item,
          layout,
          getPendingContents(group, {
            count: group.count,
            failed,
            isOpen: expanded.has(group.id),
          }),
        );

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
        placeholders: layout.placeholders,
        resources,
      };
    },
    [
      colorEvents,
      createNodeColors,
      getEventLabel,
      getPendingContents,
      placeGroupRow,
      readLeafEvents,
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
