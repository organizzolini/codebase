import { useGroupBlock } from "../../../../../../layout/use-group-block/use-group-block";
import { useWeekEdges } from "../../../../../../layout/use-week-edges/use-week-edges";
import { useCalendarGroups } from "../../../../../../query-data/use-calendar-groups/use-calendar-groups";
import { useWeekEvents } from "../../../../../../skyfield/use-week-events/use-week-events";
import { useClusterEvents } from "../use-cluster-events/use-cluster-events";

import type { UseClusterPartsResult } from "./use-cluster-parts.types";

// 🧩 Hook

/**
 * Gives the cluster parts functions.
 */
export function useClusterParts(): UseClusterPartsResult {
  // 🪝 Hooks
  const { createGroupOf, isDefaultGrouping } = useCalendarGroups();
  const { addEdgeBlocks } = useWeekEdges();
  const { getOpenBlockMinutes } = useGroupBlock();
  const { toCalendarEvents } = useWeekEvents();
  const { clusterEvents } = useClusterEvents();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    addEdgeBlocks,
    clusterEvents,
    createGroupOf,
    getOpenBlockMinutes,
    isDefaultGrouping,
    toCalendarEvents,
  };
}
