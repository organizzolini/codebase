import { useMemo } from "react";

import { getLayoutDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { useCalendarGroups } from "../../query-data/use-calendar-groups/use-calendar-groups";
import { useGroupBlock } from "../use-group-block/use-group-block";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

import { useClusterEvents } from "./hooks/use-cluster-events/use-cluster-events";
import { useOpenBlocks } from "./hooks/use-open-blocks/use-open-blocks";
import { NO_TUNING } from "./use-layout-calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseLayoutCalendarClustersProperties,
  UseLayoutCalendarClustersResult,
} from "./use-layout-calendar-clusters.types";

// 🧩 Hook

/**
 * Marks long events' ends, merges a group's concurrent events into blocks, and holds open blocks.
 */
export function useLayoutCalendarClusters(
  properties: Readonly<UseLayoutCalendarClustersProperties>,
): UseLayoutCalendarClustersResult {
  const {
    anchor,
    events,
    groupColors,
    grouping,
    layout,
    roots,
    timeZone,
    tuning,
  } = properties;

  // 🪝 Hooks
  const { createGroupOf, isDefaultGrouping } = useCalendarGroups();
  const { addEdgeBlocks } = useWeekEdges();
  const { clusterEvents } = useClusterEvents();
  const { placeSpans } = useGroupBlock();
  const groupOf = useMemo(
    () => createGroupOf(grouping, roots),
    [createGroupOf, grouping, roots],
  );
  // The days are UTC midnights standing for calendar days, so their ISO
  // dates are the days the layout shows. Read here, a frame above the memo.
  const { visible } = getLayoutDays(layout, anchor);
  const firstDay = visible.start.toISOString().slice(0, 10);
  const lastDay = new Date(visible.end.getTime() - 1)
    .toISOString()
    .slice(0, 10);
  const clustered = useMemo(() => {
    const enabled = tuning !== undefined;
    const edges = enabled
      ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
      : { blocks: [], origins: new Map<string, CalendarEventRecord>() };

    return {
      ...clusterEvents([...events, ...edges.blocks], {
        ...(tuning ?? NO_TUNING),
        colors: groupColors,
        enabled,
        firstDay,
        groupOf,
        lastDay,
        timeZone,
      }),
      origins: edges.origins,
    };
  }, [
    addEdgeBlocks,
    clusterEvents,
    events,
    firstDay,
    groupColors,
    groupOf,
    lastDay,
    timeZone,
    tuning,
  ]);

  const { expanded, handleEventClick, shown } = useOpenBlocks({
    events: clustered.events,
    // Each level a link names past the first nests a header inside the block.
    levels: isDefaultGrouping(grouping) ? 0 : grouping.length - 1,
    members: clustered.members,
    placeSpans,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    events: shown,
    expanded,
    groups: clustered.groups,
    handleEventClick,
    members: clustered.members,
    origins: clustered.origins,
  };
}
