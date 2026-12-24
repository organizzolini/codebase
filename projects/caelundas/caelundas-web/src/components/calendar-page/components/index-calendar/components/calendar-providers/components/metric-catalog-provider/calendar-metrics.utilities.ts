import {
  metricCatalogOptions,
  readCalendarEvents,
  readShared,
} from "../../../../../../../calendar-frame/events-api.utilities";
import { resolveMetrics } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { getSortMetric } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.utilities";
import { isComparing } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { isMetricLayout } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import {
  shiftPreviousDays,
  toCalendarEventsInput,
} from "../../../layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";

import { buildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog.utilities";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { MetricValue } from "../../../../../../../calendar-frame/events-api.types";
import type { MetricCatalog } from "../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type {
  ChooseMetricsOptions,
  ChosenMetrics,
  LoadedMetrics,
  ReadLayoutMetricsOptions,
} from "./calendar-metrics.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * The metrics a metric layout shows, and those read, adding what a sort orders by; none on other layouts.
 */
export async function chooseMetrics(
  client: QueryClient,
  options: Readonly<ChooseMetricsOptions>,
): Promise<ChosenMetrics | null> {
  const { layout, linked, signal, sort } = options;

  if (!isMetricLayout(layout)) {
    return null;
  }

  const catalog = buildMetricCatalog(
    await readShared(client, metricCatalogOptions(), signal),
  );
  const metrics = resolveMetrics(catalog, layout, linked);
  const wanted = listReadMetrics({ catalog, linked, metrics, sort });

  const zeroIfEmpty: string[] = [];

  for (const slug of wanted) {
    const metric = catalog.bySlug.get(slug);

    if (metric !== undefined && isZeroIfEmptyMetric(metric)) {
      zeroIfEmpty.push(slug);
    }
  }

  return { metrics, readMetrics: [...wanted], zeroIfEmpty };
}

/**
 * Reads the chosen metrics over the days through `calendarEvents`, with the equal-length period before when comparing.
 */
export async function readLayoutMetrics(
  client: QueryClient,
  options: Readonly<ReadLayoutMetricsOptions>,
): Promise<LoadedMetrics> {
  const { chosen, compare, days, filter, grouping, signal } = options;
  const comparing = isComparing(compare, grouping);
  const currentCall = toCalendarEventsInput({
    days,
    filter,
    metrics: chosen.readMetrics,
    pagination: { limit: 1, page: 1 },
  });
  const calls = comparing
    ? [
        currentCall,
        toCalendarEventsInput({
          days: shiftPreviousDays(days),
          filter,
          metrics: chosen.readMetrics,
          pagination: { limit: 1, page: 1 },
        }),
      ]
    : [currentCall];
  const [current, previous] = await readCalendarEvents(client, calls, signal);

  if (current === undefined) {
    throw new Error("Missing calendarEvents result for layout metrics.");
  }

  return {
    data: {
      timezone: current.timezone,
      total: toShownTotals(current.values, previous?.values, chosen.metrics),
    },
    days,
    ...chosen,
  };
}

// 🔏 Private Functions

/**
 * Whether a catalog metric reads 0 over an empty group rather than null.
 */
function isZeroIfEmptyMetric(metric: MetricFieldsFragment): boolean {
  if (metric.additive || metric.unit === "COUNT" || metric.unit === "NONE") {
    return true;
  }

  return (
    metric.unit === "DURATION" &&
    metric.measures.length === 1 &&
    metric.measures[0] === "covered-duration"
  );
}

/**
 * The metrics read: those shown, those a sort orders by, and unknown ones.
 */
function listReadMetrics({
  catalog,
  linked,
  metrics,
  sort,
}: Readonly<{
  catalog: MetricCatalog;
  linked: ChooseMetricsOptions["linked"];
  metrics: readonly string[];
  sort: ChooseMetricsOptions["sort"];
}>): Set<string> {
  const wanted = new Set(metrics);

  // An unknown slug is read as well, for the API to refuse.
  for (const slug of linked ?? []) {
    if (!catalog.bySlug.has(slug)) wanted.add(slug);
  }

  // A sort by a metric not shown still needs its numbers.
  for (const level of sort) {
    const metric = getSortMetric(level);

    if (metric !== undefined) wanted.add(metric);
  }

  return wanted;
}

/**
 * The totals of the metrics shown only, merging optional previous-period values.
 */
function toShownTotals(
  current: readonly MetricValue[],
  previous: readonly MetricValue[] | undefined,
  shown: readonly string[],
): MetricValue[] {
  const previousByMetric = new Map<string, null | number>();

  for (const entry of previous ?? []) {
    previousByMetric.set(entry.metric, entry.value);
  }

  const total: MetricValue[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const entry of current) {
    if (shown.includes(entry.metric)) {
      total.push({
        metric: entry.metric,
        previous:
          previous === undefined
            ? null
            : (previousByMetric.get(entry.metric) ?? null),
        value: entry.value,
      });
    }
  }

  return total;
}
