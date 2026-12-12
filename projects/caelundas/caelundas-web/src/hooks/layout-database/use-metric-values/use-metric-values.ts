import { createElement } from "react";

import {
  COUNT_FORMAT,
  EMPTY_VALUE,
  INSTANT_FORMATS,
  METRIC_BRANCHES,
  MINUTE_MILLISECONDS,
  PERCENT_FORMAT,
  SHARE_FORMAT,
} from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { isMetricLayout } from "../../layouts/use-layout-parameters/layout-names.utilities";
import { useDurationSpan } from "../use-duration-span/use-duration-span";
import { COMPACT_SPAN } from "../use-duration-span/use-duration-span.constants";

import type {
  MetricCatalog,
  MetricChange,
} from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { UseMetricValuesResult } from "./use-metric-values.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads and writes metric values and changes, offers the picker's metrics, and resolves a layout's metric list.
 */
export function useMetricValues(): UseMetricValuesResult {
  // 🪝 Hooks
  const { formatDurationSpan } = useDurationSpan();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a previous value.
   */
  function formatMetricChange(
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    previous: null | number,
  ): MetricChange {
    if (previous === null) {
      return { direction: "flat", percent: null, percentText: "", text: "" };
    }

    const delta = (value ?? 0) - previous;
    const percent = toChangePercent(delta, previous);

    if (delta === 0) {
      return {
        direction: "flat",
        percent,
        percentText: percent === null ? "" : "0%",
        text: "No change",
      };
    }

    return {
      direction: delta > 0 ? "up" : "down",
      percent,
      percentText: formatChangePercent(percent),
      text: `${delta > 0 ? "+" : "-"}${formatDelta(metric, Math.abs(delta))}`,
    };
  }

  /**
   * A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
   */
  function formatMetricValue(
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    timeZone = "UTC",
  ): string {
    if (value === null) {
      return EMPTY_VALUE;
    }

    if (metric.unit === "DURATION") {
      return formatDurationSpan(value);
    }

    if (metric.unit === "NONE") {
      return `${SHARE_FORMAT.format(value)}%`;
    }

    return metric.unit === "INSTANT"
      ? formatInstant(value, timeZone)
      : COUNT_FORMAT.format(value);
  }

  /**
   * A change in a metric's units, without its sign.
   */
  function formatDelta(
    metric: Readonly<MetricFieldsFragment>,
    amount: number,
  ): string {
    if (metric.unit === "DURATION") {
      return formatDurationSpan(amount, COMPACT_SPAN);
    }

    if (metric.unit === "INSTANT") {
      return formatDurationSpan(amount / MINUTE_MILLISECONDS, COMPACT_SPAN);
    }

    if (metric.unit === "NONE") {
      return `${SHARE_FORMAT.format(amount)} pts`;
    }

    const noun = metric.name.toLowerCase();
    // A single one drops the trailing s of each word: `1 day with event`.
    const named = amount === 1 ? noun.replaceAll(/s(?=\s|$)/gu, "") : noun;

    return `${COUNT_FORMAT.format(amount)} ${named}`;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findMetricValue,
    formatMetricChange,
    formatMetricValue,
    getMetricOptions,
    isInstantMetric,
    listChartMetrics,
    resolveMetrics,
  };
}

// 🔏 Private Functions

/**
 * One metric's value among a group's or the total's, or nothing when it was not asked for.
 */
function findMetricValue(
  values: readonly MetricValueFieldsFragment[],
  slug: string,
): MetricValueFieldsFragment | undefined {
  for (const candidate of values) {
    if (candidate.metric === slug) {
      return candidate;
    }
  }

  return undefined;
}

/**
 * A change in percent as text with its sign; empty when there is none, or it rounds to none.
 */
function formatChangePercent(percent: null | number): string {
  if (percent === null || percent === 0) {
    return "";
  }

  return `${percent > 0 ? "+" : "-"}${PERCENT_FORMAT.format(Math.abs(percent))}%`;
}

/**
 * An instant as a date and time in a zone.
 */
function formatInstant(epochMilliseconds: number, timeZone: string): string {
  let format = INSTANT_FORMATS.get(timeZone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone,
    });
    INSTANT_FORMATS.set(timeZone, format);
  }

  return format.format(epochMilliseconds);
}

/**
 * The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon and note.
 */
function getMetricOptions(
  catalog: Readonly<MetricCatalog>,
  layout?: LayoutName,
): CascaderNode[] {
  const options: CascaderNode[] = [];

  for (const branch of METRIC_BRANCHES) {
    const offered = catalog.metrics.filter(
      (metric) => metric.unit === branch.unit && isOffered(metric, layout),
    );

    if (offered.length > 0) {
      options.push({
        children: offered.map((metric) => toMetricItem(metric)),
        icon: createElement(TagIcon, { name: branch.icon }),
        label: branch.label,
        value: branch.value,
      });
    }
  }

  return options;
}

/**
 * Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
 */
function isInstantMetric(
  metric: Readonly<MetricFieldsFragment> | undefined,
): boolean {
  return metric?.unit === "INSTANT";
}

/**
 * Whether the picker offers a metric on a layout: the Charts leave out the dates.
 */
function isOffered(
  metric: Readonly<MetricFieldsFragment>,
  layout?: LayoutName,
): boolean {
  return layout !== "charts" || !isInstantMetric(metric);
}

/**
 * The metrics the Charts draw: those given without the dates, or the Charts' defaults when none is left.
 */
function listChartMetrics(
  catalog: Readonly<MetricCatalog>,
  slugs: readonly string[],
): readonly string[] {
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
}

/**
 * The metrics a layout shows: the link's that the catalog knows, else the layout's defaults; none until the catalog loads.
 */
function resolveMetrics(
  catalog: Readonly<MetricCatalog>,
  layout: LayoutName | undefined,
  slugs?: readonly string[],
): readonly string[] {
  const metricLayout = isMetricLayout(layout) ? layout : "charts";
  const known = (slugs ?? []).filter((slug) => catalog.bySlug.has(slug));
  const chosen = known.length > 0 ? known : catalog.defaults[metricLayout];

  return layout === "charts" ? listChartMetrics(catalog, chosen) : chosen;
}

/**
 * A change as a percent of the previous value, to one decimal; none when the previous was none.
 */
function toChangePercent(delta: number, previous: number): null | number {
  return previous === 0
    ? null
    : Math.round((delta / Math.abs(previous)) * 1000) / 10;
}

/**
 * A metric as a row of the picker.
 */
function toMetricItem(metric: Readonly<MetricFieldsFragment>): CascaderNode {
  return {
    description: metric.note,
    icon: createElement(TagIcon, { name: metric.icon }),
    keywords: [metric.name],
    label: metric.name,
    value: metric.slug,
  };
}
