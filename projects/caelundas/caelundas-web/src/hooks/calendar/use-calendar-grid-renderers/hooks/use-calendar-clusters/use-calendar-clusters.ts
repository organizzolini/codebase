import { useMemo, useState } from "react";

import { getViewWindows } from "../../../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { useGridEvents } from "../../../../events/use-grid-events/use-grid-events";
import { useCalendarGroups } from "../../../../grid/use-calendar-groups/use-calendar-groups";
import { useEdgeBlocks } from "../../../../grid/use-edge-blocks/use-edge-blocks";

import { CLUSTER_ID_PREFIX } from "./calendar-clusters.constants";
import { useClusterEvents } from "./hooks/use-cluster-events/use-cluster-events";
import { useOpenBlocks } from "./hooks/use-open-blocks/use-open-blocks";
import {
  CLUSTER_TUNING,
  CLUSTERED_VIEWS,
} from "./use-calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  UseCalendarClustersProperties,
  UseCalendarClustersResult,
} from "./use-calendar-clusters.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🧩 Hook

/**
 * Marks long events' ends, merges a group's concurrent events into blocks, and holds open blocks.
 */
export function useCalendarClusters(
  properties: Readonly<UseCalendarClustersProperties>,
): UseCalendarClustersResult {
  const {
    anchor,
    compact = false,
    events,
    groupColors,
    grouping,
    roots,
    timeZone,
    view,
  } = properties;

  // 🪝 Hooks
  const { clusterEvents } = useClusterEvents();

  const { toCalendarEvents } = useGridEvents();
  const { addEdgeBlocks } = useEdgeBlocks();
  const { createGroupOf } = useCalendarGroups();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const groupOf = useMemo(
    () => createGroupOf(grouping, roots),
    [createGroupOf, grouping, roots],
  );
  const clustered = useMemo(() => {
    // The days are UTC midnights standing for calendar days, so their ISO
    // dates are the days the view shows.
    const { visible } = getViewWindows(view, anchor);
    const enabled = CLUSTERED_VIEWS.has(view);
    const firstDay = visible.start.toISOString().slice(0, 10);
    const lastDay = new Date(visible.end.getTime() - 1)
      .toISOString()
      .slice(0, 10);
    const edges = enabled
      ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
      : { blocks: [], origins: new Map<string, CalendarEventRecord>() };
    const tuning =
      view === "day" || view === "week"
        ? CLUSTER_TUNING[compact ? "week" : view]
        : CLUSTER_TUNING.week;

    return {
      ...clusterEvents([...events, ...edges.blocks], {
        ...tuning,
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
    anchor,
    compact,
    events,
    groupColors,
    groupOf,
    timeZone,
    view,
    clusterEvents,
  ]);

  // 🏗 Setup
  const { shown } = useOpenBlocks({ clustered, expanded, grouping });
  // The month is drawn by the app, so the event calendar is handed none for it.
  const calendarEvents = useMemo(
    () =>
      toCalendarEvents(shown, {
        isMonth: view === "month",
        origins: clustered.origins,
      }),
    [clustered.origins, shown, toCalendarEvents, view],
  );

  // 💪 Handlers
  const handleEventClick = (occurrence: EventCalendarOccurrence): void => {
    if (occurrence.eventId.startsWith(CLUSTER_ID_PREFIX)) {
      setExpanded((previous) => {
        const next = new Set(previous);

        if (!next.delete(occurrence.eventId)) {
          next.add(occurrence.eventId);
        }

        return next;
      });
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    calendarEvents,
    events: shown,
    expanded,
    groups: clustered.groups,
    handleEventClick,
    members: clustered.members,
    origins: clustered.origins,
  };
}
