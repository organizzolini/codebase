import { use, useCallback } from "react";

import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";
import { usePlacedGroups } from "../../../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { useGridViews } from "../../../../hooks/use-grid-views/use-grid-views";

import type {
  BandGroupsOptions,
  UseBandGroupsResult,
} from "./use-band-groups.types";

// 🧩 Hook

/**
 * Gives the groups a bar or an all-day column draws of those running through its span.
 */
export function useBandGroups(
  options: Readonly<BandGroupsOptions>,
): UseBandGroupsResult {
  const { groupColors, timeZone } = options;

  // 🪝 Hooks
  const { colorOf, expanded, failed, grouping, groups, spans } = use(
    CalendarGroupsContext,
  );
  const { isCounted, toBandView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();

  // 🏗 Setup
  const toBandGroups = useCallback<UseBandGroupsResult["toBandGroups"]>(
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
        toBandView({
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
      toBandView,
      toPlacedGroups,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toBandGroups };
}
