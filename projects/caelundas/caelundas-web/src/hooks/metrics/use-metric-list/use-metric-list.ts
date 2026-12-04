import { useMemo } from "react";

import { isMetricView } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";

import type { MetricCatalog } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseMetricListResult } from "./use-metric-list.types";

// 🧩 Hook

/**
 * Lists the chart metrics and resolves the picked ones.
 */
export function useMetricList(): UseMetricListResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The metrics the Charts draw, or their defaults when none is left. */
    const listChartMetrics = (
      catalog: Readonly<MetricCatalog>,
      slugs: readonly string[],
    ): readonly string[] => {
      const kept: string[] = [];

      // A loop rather than a filter callback keeps the call stacks shallow.
      for (const slug of slugs) {
        if (catalog.bySlug.get(slug)?.unit !== "INSTANT") {
          kept.push(slug);
        }
      }

      if (kept.length === slugs.length) {
        return slugs;
      }

      return kept.length === 0 ? catalog.defaults.charts : kept;
    };
    /** The metrics a layout shows: the link's that the catalog knows. */
    const resolveMetrics = (
      catalog: Readonly<MetricCatalog>,
      view: CalendarViewName | undefined,
      slugs?: readonly string[],
    ): readonly string[] => {
      const layout = isMetricView(view) ? view : "charts";
      const known = (slugs ?? []).filter((slug) => catalog.bySlug.has(slug));
      const chosen = known.length > 0 ? known : catalog.defaults[layout];

      return view === "charts" ? listChartMetrics(catalog, chosen) : chosen;
    };

    return { listChartMetrics, resolveMetrics };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
