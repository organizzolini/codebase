import { useMemo } from "react";

import { useEventGroups } from "../../../../query-data/use-event-groups/use-event-groups";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseClusterInputOptions,
  UseClusterInputResult,
} from "./use-cluster-input.types";

// 🧩 Hook

/**
 * Gives the events with edge blocks, and each one's first-level groups.
 */
export function useClusterInput(
  options: Readonly<UseClusterInputOptions>,
): UseClusterInputResult {
  const {
    addEdgeBlocks,
    enabled,
    events,
    fields,
    firstDay,
    grouping,
    lastDay,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { buildEventGroups } = useEventGroups();

  // 🏗 Setup
  const edges = useMemo(
    () =>
      enabled
        ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
        : { blocks: [], origins: new Map<string, CalendarEventRecord>() },
    [addEdgeBlocks, enabled, events, firstDay, lastDay, timeZone],
  );
  const all = useMemo(
    () => [...events, ...edges.blocks],
    [edges.blocks, events],
  );
  const groupsOf = useMemo(() => {
    const byEvent = new Map<CalendarEventRecord, EventGroupNode[]>();
    const groups = enabled
      ? buildEventGroups(all, grouping.slice(0, 1), fields)
      : [];

    for (const group of groups) {
      for (const event of group.events) {
        byEvent.set(event, [...(byEvent.get(event) ?? []), group]);
      }
    }

    return (event: CalendarEventRecord): readonly EventGroupNode[] =>
      byEvent.get(event) ?? [];
  }, [all, buildEventGroups, enabled, fields, grouping]);

  // 🎁 Result
  return { all, edges, groupsOf };
}
