import { use, useMemo } from "react";

import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { usePlacedGroups } from "../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { useGridViews } from "../use-grid-views/use-grid-views";

import type {
  UseCellGroupsProperties,
  UseCellGroupsResult,
} from "./use-cell-groups.types";

// 🧩 Hook

/**
 * Gives the groups a month's day or a year's month draws, less what the bar around it does.
 */
export function useCellGroups(
  properties: Readonly<UseCellGroupsProperties>,
): UseCellGroupsResult {
  const { groupColors, leftOut, period, timeZone } = properties;

  // 🪝 Hooks
  const {
    colorOf,
    expanded,
    failed,
    groups: loaded,
    spans,
  } = use(CalendarGroupsContext);
  const { toCellView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();
  const groups = useMemo(
    () =>
      toPlacedGroups(
        loaded ?? [],
        toCellView(period, {
          colorOf,
          colors: groupColors,
          expanded,
          failed,
          leftOut,
          spans,
          timeZone,
        }),
      ),
    [
      colorOf,
      expanded,
      failed,
      groupColors,
      leftOut,
      loaded,
      period,
      spans,
      timeZone,
      toCellView,
      toPlacedGroups,
    ],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}
