import { useMemo } from "react";

import { AGENDA_DAY_COUNT } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";
import { useNavigationSync } from "../../calendar/use-navigation-sync/use-navigation-sync";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useEventMetrics } from "./hooks/use-event-metrics/use-event-metrics";
import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";
import { useSortTotals } from "./hooks/use-sort-totals/use-sort-totals";

import type {
  UseMetricLayoutOptions,
  UseMetricLayoutResult,
} from "./use-metric-layout.types";

// 🧩 Hook

/**
 * Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's navigation by days.
 */
export function useMetricLayout(
  options: Readonly<UseMetricLayoutOptions>,
): UseMetricLayoutResult {
  const {
    onDateChange,
    onNavigationChange,
    rootsUntilTouched = false,
    sort,
    ...query
  } = options;
  const { agendaDays = AGENDA_DAY_COUNT, anchor, timeZone } = query;

  // 🪝 Hooks
  const { addSortMetrics, keepShownTotals } = useSortTotals();

  const { sortMetricGroups } = useMetricTree();
  useNavigationSync({
    anchor,
    dayCount: agendaDays,
    onDateChange,
    onNavigationChange,
    timeZone,
  });
  // A sort by a metric not shown still needs its numbers, so they are read too.
  const read = useMemo(
    () => addSortMetrics(query.metrics, sort),
    [query.metrics, sort],
  );
  const metrics = useEventMetrics({ ...query, metrics: read });
  // Every group the API returns, empty ones too: none is ever left out.
  const { colorGroups, data } = useMemo(() => {
    const groups = sortMetricGroups(metrics.data?.groups ?? [], sort);

    return {
      colorGroups: groups,
      data:
        metrics.data === undefined
          ? undefined
          : { ...keepShownTotals(metrics.data, query.metrics), groups },
    };
  }, [metrics.data, query.metrics, sort]);

  const { expanded, open, toggle } = useMetricExpansion(
    data,
    rootsUntilTouched,
  );
  const { rows } = useMetricGroupRows(data, expanded);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // 🎁 Result
  return {
    colorGroups,
    data,
    error: metrics.error,
    expanded,
    open,
    refetch: metrics.refetch,
    rows,
    status: metrics.status,
    toggle,
  };
}
