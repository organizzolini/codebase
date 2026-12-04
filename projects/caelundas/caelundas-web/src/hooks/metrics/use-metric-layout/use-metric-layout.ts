import { useEffect, useMemo } from "react";

import { sortMetricGroups } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities";
import { AGENDA_DAY_COUNT } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";
import { useTableNavigation } from "../../table/use-table-navigation/use-table-navigation";

import { useEventMetrics } from "./hooks/use-event-metrics/use-event-metrics";
import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";
import { addSortMetrics, keepShownTotals } from "./use-metric-layout.utilities";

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
  const { createTableNavigation } = useTableNavigation();
  // A sort by a metric not shown still needs its numbers, so they are read too.
  const read = useMemo(
    () => addSortMetrics(query.metrics, sort),
    [query.metrics, sort],
  );
  const metrics = useEventMetrics({ ...query, metrics: read });
  // Every group the API returns, empty ones too: none is ever left out.
  const colorGroups = useMemo(
    () => sortMetricGroups(metrics.data?.groups ?? [], sort),
    [metrics.data, sort],
  );
  const data = useMemo(
    () =>
      metrics.data === undefined
        ? undefined
        : {
            ...keepShownTotals(metrics.data, query.metrics),
            groups: colorGroups,
          },
    [colorGroups, metrics.data, query.metrics],
  );

  const { expanded, open, toggle } = useMetricExpansion(
    data,
    rootsUntilTouched,
  );
  const { rows } = useMetricGroupRows(data, expanded);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(
      createTableNavigation({
        anchor,
        dayCount: agendaDays,
        onDateChange,
        timeZone,
      }),
    );
  }, [agendaDays, anchor, onDateChange, onNavigationChange, timeZone]);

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
