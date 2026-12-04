import { useMemo } from "react";

import { createEventGroupFields } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { DEFAULT_SORTS } from "../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import { useGroupSorting } from "../../query/use-event-groups/hooks/use-group-sorting/use-group-sorting";
import { useRowColumns } from "../use-row-columns/use-row-columns";
import { useTimelineLanes } from "../use-timeline-lanes/use-timeline-lanes";
import { useTimelineRows } from "../use-timeline-rows/use-timeline-rows";

import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupLevel } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseTimelineLayoutResult } from "./use-timeline-layout.types";
import type { GanttScale } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lays the timeline's events out as rows, a count column, and bars in lanes at a scale and zoom.
 */
export function useTimelineLayout(
  events: readonly CalendarEventRecord[],
  options: Readonly<{
    facets: readonly EventFacet[];
    groupColors?: ReadonlyMap<string, string> | undefined;
    grouping: readonly EventGroupLevel[];
    scale: GanttScale;
    sort?: readonly GroupSort[] | undefined;
    zoom: number;
  }>,
): UseTimelineLayoutResult {
  const { facets, groupColors, grouping, scale, sort, zoom } = options;

  // 🪝 Hooks
  const { createTagRanks } = useGroupSorting();

  const { createTimelineLayout } = useTimelineLanes();
  const { toCountColumns } = useRowColumns();
  const { toTimelineRows } = useTimelineRows();

  // 🏗 Setup
  const rows = useMemo(
    () =>
      toTimelineRows(events, grouping, {
        fields: createEventGroupFields(facets),
        ranks: createTagRanks(facets),
        sort: sort ?? DEFAULT_SORTS,
        tagColors: groupColors,
      }),
    [events, facets, groupColors, grouping, sort, toTimelineRows],
  );
  const layout = useMemo(
    () => createTimelineLayout(rows, { scale, zoom }),
    [createTimelineLayout, rows, scale, zoom],
  );
  const columns = useMemo(
    () => toCountColumns(rows.counts),
    [rows, toCountColumns],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, layout, rows };
}
