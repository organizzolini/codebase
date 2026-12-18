import { useMemo } from "react";

import { getLayoutDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useGroupBlock } from "../../../use-group-block/use-group-block";
import { useClusterEvents } from "../use-cluster-events/use-cluster-events";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

import { useClusterInput } from "./hooks/use-cluster-input/use-cluster-input";
import { useOpenBlocks } from "./hooks/use-open-blocks/use-open-blocks";
import { NO_TUNING } from "./use-layout-calendar-clusters.constants";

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
    fields,
    groupColors,
    grouping,
    layout,
    opening,
    timeZone,
    tuning,
  } = properties;

  // 🪝 Hooks
  const { addEdgeBlocks } = useWeekEdges();
  const { clusterEvents } = useClusterEvents();
  const { placeSpans } = useGroupBlock();

  // 🏗 Setup
  // The days are UTC midnights standing for calendar days, so their ISO
  // dates are the days the layout shows. Read here, a frame above the memo.
  const { visible } = getLayoutDays(layout, anchor);
  const firstDay = visible.start.toISOString().slice(0, 10);
  const lastDay = new Date(visible.end.getTime() - 1)
    .toISOString()
    .slice(0, 10);
  const enabled = tuning !== undefined;
  const { all, edges, groupsOf } = useClusterInput({
    addEdgeBlocks,
    enabled,
    events,
    fields,
    firstDay,
    grouping,
    lastDay,
    timeZone,
  });
  const clustered = useMemo(
    () => ({
      ...clusterEvents(all, {
        ...(tuning ?? NO_TUNING),
        colors: groupColors,
        enabled,
        firstDay,
        groupsOf,
        lastDay,
        timeZone,
      }),
      origins: edges.origins,
    }),
    [
      all,
      clusterEvents,
      edges.origins,
      enabled,
      firstDay,
      groupColors,
      groupsOf,
      lastDay,
      timeZone,
      tuning,
    ],
  );

  const { expanded, handleEventClick, shown } = useOpenBlocks({
    events: clustered.events,
    groups: clustered.groups,
    // Each level a link names past the first nests a header inside the block.
    levels: Math.max(grouping.length - 1, 0),
    members: clustered.members,
    opening,
    placeSpans,
  });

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
