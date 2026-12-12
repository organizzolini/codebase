import { useCallback, useMemo, useState } from "react";

import { getLayoutDays } from "../../../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import { CLUSTER_ID_PREFIX } from "./calendar-clusters.constants";
import { useClusterParts } from "./hooks/use-cluster-parts/use-cluster-parts";
import {
  CLUSTER_TUNING,
  CLUSTERED_VIEWS,
} from "./use-calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
    layout,
    roots,
    timeZone,
  } = properties;
  const {
    addEdgeBlocks,
    clusterEvents,
    createGroupOf,
    getOpenBlockMinutes,
    isDefaultGrouping,
    toCalendarEvents,
  } = useClusterParts();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const groupOf = useMemo(
    () => createGroupOf(grouping, roots),
    [grouping, roots],
  );
  const clustered = useMemo(() => {
    // The days are UTC midnights standing for calendar days, so their ISO
    // dates are the days the layout shows.
    const { visible } = getLayoutDays(layout, anchor);
    const enabled = CLUSTERED_VIEWS.has(layout);
    const firstDay = visible.start.toISOString().slice(0, 10);
    const lastDay = new Date(visible.end.getTime() - 1)
      .toISOString()
      .slice(0, 10);
    const edges = enabled
      ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
      : { blocks: [], origins: new Map<string, CalendarEventRecord>() };
    const tuning =
      layout === "day" || layout === "week"
        ? CLUSTER_TUNING[compact ? "week" : layout]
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
    anchor,
    clusterEvents,
    compact,
    events,
    groupColors,
    groupOf,
    timeZone,
    layout,
  ]);

  // 🏗 Setup
  // An open block grows downward, by the least that makes its cards legible, never past its day.
  const shown = useMemo(() => {
    const open: CalendarEventRecord[] = [];
    // Each level a link names past the first nests a header inside the block.
    const levels = isDefaultGrouping(grouping) ? 0 : grouping.length - 1;

    for (const event of clustered.events) {
      const members = expanded.has(event.id)
        ? clustered.members.get(event.id)
        : undefined;
      const needed =
        members === undefined
          ? 0
          : event.start.getTime() +
            getOpenBlockMinutes(members, levels) * 60_000;

      open.push(
        needed > event.end.getTime()
          ? { ...event, end: new Date(needed) }
          : event,
      );
    }

    return open;
  }, [clustered, expanded, grouping]);
  // The month is drawn by the app, so the event calendar is handed none for it.
  const calendarEvents = useMemo(
    () =>
      toCalendarEvents(shown, {
        isMonth: layout === "month",
        origins: clustered.origins,
      }),
    [clustered.origins, shown, layout],
  );

  // 💪 Handlers
  const handleEventClick = useCallback(
    (occurrence: EventCalendarOccurrence) => {
      if (occurrence.eventId.startsWith(CLUSTER_ID_PREFIX)) {
        setExpanded((previous) => toggleCluster(previous, occurrence.eventId));
      }
    },
    [],
  );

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

// 🔏 Private Functions

/**
 * The open clusters with one more opened, or closed when it was open.
 */
function toggleCluster(
  open: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> {
  const next = new Set(open);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
}
