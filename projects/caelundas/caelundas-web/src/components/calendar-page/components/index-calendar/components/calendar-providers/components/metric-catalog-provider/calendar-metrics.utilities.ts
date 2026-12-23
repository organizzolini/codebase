import { readCalendarEvents } from "../../../../../../../calendar-frame/events-api.utilities";
import { resolveMetrics } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.utilities";
import { getSortMetric } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-tree/hooks/use-metric-compare/use-metric-compare.utilities";
import { isComparing } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { isMetricLayout } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  shiftPreviousDays,
  toCalendarEventsInput,
} from "../../../layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";

import { buildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog.utilities";
import { askMetricCatalog } from "./hooks/use-catalog-status/use-catalog-status.utilities";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { MetricValue } from "../../../../../../../calendar-frame/events-api.types";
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

    if (metric !== undefined && catalog.bySlug.has(metric)) {
      wanted.add(metric);
    }
  }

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
  options: Readonly<ReadLayoutMetricsOptions>,
): Promise<LoadedMetrics> {
  const { chosen, compare, days, filter, grouping } = options;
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
  const [current, previous] = await readCalendarEvents(calls);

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
