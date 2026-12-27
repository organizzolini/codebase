import { use, useCallback } from "react";

import { useGridViews } from "../../components/calendar-month-grid/hooks/use-grid-views/use-grid-views";
import { usePlacedGroups } from "../../components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import type {
  SpanGroupsOptions,
  UseSpanGroupsResult,
} from "./use-span-groups.types";

// 🧩 Hook

/**
 * Gives the groups a bar or an all-day column draws of those running through its span.
 */
export function useSpanGroups(
  options: Readonly<SpanGroupsOptions>,
): UseSpanGroupsResult {
  const { groupColors, timeZone } = options;

  // 🪝 Hooks
  const { colorOf, expanded, failed, grouping, groups, spans } = use(
    CalendarGroupsContext,
  );
  const { isCounted, toSpanView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();

  // 🏗 Setup
  const toSpanGroups = useCallback<UseSpanGroupsResult["toSpanGroups"]>(
    ({ leftOut, place, span }) => {
      const wanted = leftOut === undefined ? [span] : [span, leftOut];

      // The groups read may count another layout's spans, until this one's land.
      if (
        grouping.levels[0] &&
        (groups === null || !isCounted(spans, wanted))
      ) {
        return null;
      }

      return toPlacedGroups(
        groups ?? [],
        toSpanView({
          colorOf,
          colors: groupColors,
          expanded,
          failed,
          leftOut,
          place,
          span,
          spans,
          timeZone,
        }),
      );
    },
    [
      colorOf,
      expanded,
      failed,
      groupColors,
      grouping,
      groups,
      isCounted,
      spans,
      timeZone,
      toSpanView,
      toPlacedGroups,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toSpanGroups };
}
