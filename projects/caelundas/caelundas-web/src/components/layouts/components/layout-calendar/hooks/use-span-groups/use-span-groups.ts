import { use, useCallback, useMemo } from "react";

import { useGridViews } from "../../components/calendar-month-grid/hooks/use-grid-views/use-grid-views";
import { usePlacedGroups } from "../../components/calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import type { EventSpan } from "../../../../../calendar-frame/events-api.types";
import type {
  SpanGroupsOptions,
  UseSpanGroupsResult,
} from "./use-span-groups.types";

// 🧩 Hook

/**
 * Gives the groups a bar or an all-day column draws of those running through its span, and a cell of the rest.
 */
export function useSpanGroups(
  options: Readonly<SpanGroupsOptions>,
): UseSpanGroupsResult {
  const { groupColors, timeZone } = options;

  // 🪝 Hooks
  const { colorOf, expanded, failed, grouping, groups, spans } = use(
    CalendarGroupsContext,
  );
  const { isCounted, toCellView, toSpanView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();

  // 🏗 Setup
  const drawing = useMemo(
    () => ({
      colorOf,
      colors: groupColors,
      expanded,
      failed,
      spans,
      timeZone,
    }),
    [colorOf, expanded, failed, groupColors, spans, timeZone],
  );
  // The groups read may count another layout's spans, until this one's land.
  const isUnread = useCallback(
    (wanted: readonly EventSpan[]): boolean =>
      grouping.levels[0] !== undefined &&
      (groups === null || !isCounted(spans, wanted)),
    [grouping, groups, isCounted, spans],
  );
  const toCellGroups = useCallback<UseSpanGroupsResult["toCellGroups"]>(
    (period, leftOut) =>
      isUnread([leftOut])
        ? null
        : toPlacedGroups(
            groups ?? [],
            toCellView(period, { ...drawing, leftOut }),
          ),
    [drawing, groups, isUnread, toCellView, toPlacedGroups],
  );
  const toSpanGroups = useCallback<UseSpanGroupsResult["toSpanGroups"]>(
    ({ leftOut, place, span }) =>
      isUnread(leftOut === undefined ? [span] : [span, leftOut])
        ? null
        : toPlacedGroups(
            groups ?? [],
            toSpanView({ ...drawing, leftOut, place, span }),
          ),
    [drawing, groups, isUnread, toPlacedGroups, toSpanView],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isUnread, toCellGroups, toSpanGroups };
}
