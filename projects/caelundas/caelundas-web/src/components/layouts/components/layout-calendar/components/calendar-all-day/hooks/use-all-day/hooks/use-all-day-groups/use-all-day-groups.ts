import { useCallback } from "react";

import { isOpenAt } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";

import type { EventGroupNode } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { UseAllDayGroupsResult } from "./use-all-day-groups.types";

// 🧩 Hook

/**
 * Gives all day groups functions.
 */
export function useAllDayGroups(): UseAllDayGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A day's groups as slim-row pills, and as cards opened from it.
   */
  const partitionGroups = useCallback(
    (
      groups: readonly EventGroupNode[],
      open: ReadonlySet<string>,
      place: string,
    ): {
      closed: EventGroupNode[];
      opened: EventGroupNode[];
    } => {
      const closed: EventGroupNode[] = [];
      const opened: EventGroupNode[] = [];

      // A loop rather than filter callbacks keeps the call stack shallow.
      for (const group of groups) {
        (isOpenAt(open, place, group.id) ? opened : closed).push(group);
      }

      return { closed, opened };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { partitionGroups };
}
