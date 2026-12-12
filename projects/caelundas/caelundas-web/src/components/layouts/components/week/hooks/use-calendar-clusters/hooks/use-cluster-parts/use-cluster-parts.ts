import { useCalendarGroups } from "../../../../components/calendar-all-day/hooks/use-calendar-groups/use-calendar-groups";
import { useWeekEdges } from "../../../use-week-edges/use-week-edges";

import { useClusterEvents } from "./hooks/use-cluster-events/use-cluster-events";
import { useGroupBlock } from "./hooks/use-group-block/use-group-block";
import { useWeekEvents } from "./hooks/use-week-events/use-week-events";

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
