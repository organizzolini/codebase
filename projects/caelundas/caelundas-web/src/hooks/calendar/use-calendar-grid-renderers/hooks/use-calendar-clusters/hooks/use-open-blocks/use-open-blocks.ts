import { useMemo } from "react";

import { useDefaultGrouping } from "../../../../../../grid/use-default-grouping/use-default-grouping";
import { useGroupSpans } from "../../../../../../grid/use-group-spans/use-group-spans";

import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  UseOpenBlocksProperties,
  UseOpenBlocksResult,
} from "./use-open-blocks.types";

// 🧩 Hook

/**
 * Grows each open block downward by the least that makes its cards legible, never past its day.
 */
export function useOpenBlocks(
  properties: Readonly<UseOpenBlocksProperties>,
): UseOpenBlocksResult {
  const { clustered, expanded, grouping } = properties;

  // 🪝 Hooks
  const { isDefaultGrouping } = useDefaultGrouping();

  const { getOpenBlockMinutes } = useGroupSpans();

  // 🏗 Setup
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
  }, [clustered, expanded, getOpenBlockMinutes, grouping, isDefaultGrouping]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { shown };
}
