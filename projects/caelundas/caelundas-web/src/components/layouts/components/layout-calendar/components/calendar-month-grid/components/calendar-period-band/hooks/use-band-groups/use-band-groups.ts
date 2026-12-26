import { use, useMemo } from "react";

import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";
import { usePlacedGroups } from "../../../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { useGridViews } from "../../../../hooks/use-grid-views/use-grid-views";

import type {
  BandGroupsOptions,
  UseBandGroupsResult,
} from "./use-band-groups.types";

// 🧩 Hook

/**
 * The groups a bar draws, or null until its spans are counted.
 */
export function useBandGroups(
  options: Readonly<BandGroupsOptions>,
): UseBandGroupsResult {
  const { groupColors, kind, leftOut, span, timeZone } = options;

  // 🪝 Hooks
  const {
    colorOf,
    expanded,
    failed,
    grouping,
    groups: loaded,
    spans,
  } = use(CalendarGroupsContext);
  const { isCounted, toBandView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();
  // 🏗 Setup
  const groups = useMemo(() => {
    const wanted = leftOut === undefined ? [span] : [span, leftOut];

    // The groups read may count another layout's spans, until this one's land.
    if (grouping.levels[0] && (loaded === null || !isCounted(spans, wanted))) {
      return null;
    }

    return toPlacedGroups(
      loaded ?? [],
      toBandView({
        colorOf,
        colors: groupColors,
        expanded,
        failed,
        kind,
        leftOut,
        span,
        spans,
        timeZone,
      }),
    );
  }, [
    colorOf,
    expanded,
    failed,
    groupColors,
    grouping,
    isCounted,
    kind,
    leftOut,
    loaded,
    span,
    spans,
    timeZone,
    toBandView,
    toPlacedGroups,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}
