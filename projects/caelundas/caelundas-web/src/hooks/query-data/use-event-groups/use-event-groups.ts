import { useCallback } from "react";

import { useBuildEventGroups } from "./hooks/use-build-event-groups/use-build-event-groups";
import { useColorEventGroups } from "./hooks/use-color-event-groups/use-color-event-groups";
import { useOrderEventGroups } from "./hooks/use-order-event-groups/use-order-event-groups";

import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  CalendarGroupOptions,
  UseEventGroupsResult,
} from "./use-event-groups.types";

// 🧩 Hook

/**
 * Gives a group tree: its building from events, ordered as the API listed its groups, and colored for the calendar.
 */
export function useEventGroups(): UseEventGroupsResult {
  // 🪝 Hooks
  const { buildEventGroups } = useBuildEventGroups();
  const { colorEventGroups } = useColorEventGroups();
  const { orderEventGroups } = useOrderEventGroups();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Builds a cell's group tree, in the API's order, and colored.
   */
  const buildCalendarGroups = useCallback(
    (
      events: readonly CalendarEventRecord[],
      grouping: readonly EventGroupLevelInput[],
      options: Readonly<CalendarGroupOptions>,
    ): EventGroupNode[] => {
      const { colors, fields, groupOrder } = options;

      return colorEventGroups(
        orderEventGroups(
          buildEventGroups(events, grouping, fields),
          groupOrder,
        ),
        colors,
      );
    },
    [buildEventGroups, colorEventGroups, orderEventGroups],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildCalendarGroups, buildEventGroups, orderEventGroups };
}
