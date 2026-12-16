import { createElement, useCallback } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useEventLabel } from "../../../../../../events/use-event-label/use-event-label";
import { useTableGroupRow } from "../../../../../../layout-database-table/use-table-group-row/use-table-group-row";
import { useEventColors } from "../../../../../../query-data/use-event-colors/use-event-colors";
import { useGanttEvents } from "../use-gantt-events/use-gantt-events";
import { useUngroupedRows } from "../use-ungrouped-rows/use-ungrouped-rows";

import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  RowLayout,
  TimelineRows,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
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
    [
      colorEvents,
      createNodeColors,
      getEventLabel,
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
