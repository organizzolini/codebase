import { MetricsDocument } from "../../../../graphql/generated/operations";
import { METRICS_CACHE } from "../../../layout-groups-provider/hooks/use-group-levels/events-api.constants";
import {
  queryApi,
  withDateRule,
} from "../../../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import { readCached } from "../../../layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-cache.utilities";
import { resolveMetrics } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.utilities";
import { getSortMetric } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.utilities";
import { isComparing } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { isMetricLayout } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import { buildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog.utilities";
import { askMetricCatalog } from "./use-catalog-status.utilities";

import type { MetricsInput } from "../../../../graphql/generated/operations";
import type { MetricsData } from "../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  ChooseMetricsOptions,
  ChosenMetrics,
  LoadedMetrics,
  ReadLayoutMetricsOptions,
} from "./calendar-metrics.types";

// 🌎 Public Functions

/**
 * The metrics a metric layout shows, and those read, adding what a sort orders by; none on other layouts.
 */
export async function chooseMetrics(
  options: Readonly<ChooseMetricsOptions>,
): Promise<ChosenMetrics | null> {
  const { layout, linked, sort } = options;

  if (!isMetricLayout(layout)) {
    return null;
  }

  // The catalog is asked for and built here, so the stack of its read stays shallow.
  const catalog = buildMetricCatalog(await askMetricCatalog());
  const metrics = resolveMetrics(catalog, layout, linked);
  // A sort by a metric not shown still needs its numbers, so they are read too.
  const wanted = new Set(metrics);

  for (const level of sort) {
    const metric = getSortMetric(level);

    if (metric !== undefined) {
      wanted.add(metric);
    }
  }

  return { metrics, readMetrics: [...wanted] };
}

/**
 * Reads the chosen metrics over the days, once for the same input, with the change from the period before when comparing.
 */
export async function readLayoutMetrics(
  options: Readonly<ReadLayoutMetricsOptions>,
): Promise<LoadedMetrics> {
  const { chosen, compare, days, filter, grouping } = options;
  const input: MetricsInput = {
    compareToPrevious: isComparing(compare, grouping),
    filter: withDateRule(filter, days),
    metrics: [...chosen.readMetrics],
  };
  const read = await readCached(
    METRICS_CACHE,
    JSON.stringify(input),
    // The query is made here, so the stack of a read stays shallow.
    async () => {
      const { metrics } = await queryApi(MetricsDocument, { input });

      return metrics;
    },
  );

  return { data: toShownTotals(read, chosen.metrics), days, ...chosen };
}

// 🔏 Private Functions

/**
 * The metrics' answer with the totals of the metrics shown only, the others having been read to sort by.
 */
function toShownTotals(
  read: MetricsData,
  shown: readonly string[],
): MetricsData {
  const total: MetricsData["total"][number][] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const value of read.total) {
    if (shown.includes(value.metric)) {
      total.push(value);
    }
  }

  return total.length === read.total.length ? read : { ...read, total };
}
