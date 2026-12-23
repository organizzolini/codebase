import { createElement } from "react";

import { TagIcon } from "../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { useMetricCatalog } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { useMetricOptions } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options";
import { METRIC_BRANCHES } from "../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import { useFacetMenu } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu";
import { parseMetrics } from "../../../../../../metric-slugs.utilities";
import { METRICS_PLACEHOLDER } from "../../../../select-strip.constants";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  UseSelectMetricsProperties,
  UseSelectMetricsResult,
} from "./use-select-metrics.types";

// 🧩 Hook

/**
 * Gives the charts' Select strip: a facet for each metric measured, with picks, moves and removals written back; one stays.
 */
export function useSelectMetrics(
  properties: Readonly<UseSelectMetricsProperties>,
): UseSelectMetricsResult {
  const { fold, layout, onChange, value: linked } = properties;

  // 🪝 Hooks
  const { getMetricOptions, resolveMetrics } = useMetricOptions();
  const { catalog } = useMetricCatalog();
  const { moveListItem } = useFacetMenu();

  // 🏗 Setup
  const metrics = resolveMetrics(catalog, layout, linked);
  const items = getMetricOptions(catalog, layout);
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, metric] of metrics.entries()) {
    const descriptor = catalog.bySlug.get(metric);

    // Until the catalog is read, no metric has a name to show.
    if (descriptor !== undefined) {
      facets.push({
        ellipsis: {
          onFold: fold,
          onMoveLeft:
            index === 0
              ? undefined
              : () => {
                  onChange(moveListItem(metrics, index, -1));
                },
          onMoveRight:
            index === metrics.length - 1
              ? undefined
              : () => {
                  onChange(moveListItem(metrics, index, 1));
                },
          onOnly:
            metrics.length === 1
              ? undefined
              : () => {
                  onChange([metric]);
                },
          onRemove:
            metrics.length === 1
              ? undefined
              : () => {
                  onChange(metrics.filter((_entry, at) => at !== index));
                },
        },
        icon: createElement(TagIcon, { name: descriptor.icon }),
        key: metric,
        label: descriptor.name,
      });
    }
  }

  // 💪 Handlers
  const menu: QueryMenuModel = {
    branchBoxes: true,
    cascade: false,
    defaultExpanded: METRIC_BRANCHES.map((branch) => branch.value),
    items,
    multiple: true,
    onValueChange: (next) => {
      onChange(toMetricList(next, metrics));
    },
    placeholder: METRICS_PLACEHOLDER,
    value: metrics,
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { facets, menu, names: facets.map((facet) => facet.label) };
}

// 🔏 Private Functions

/**
 * The metrics after a list click: ticked ones keep their place, newly ticked ones follow; one always stays, so the last cannot be cleared.
 */
function toMetricList(
  next: readonly string[],
  previous: readonly string[],
): string[] {
  const ticked = parseMetrics(next) ?? [];
  const kept = previous.filter((metric) => ticked.includes(metric));
  const added = ticked.filter((metric) => !previous.includes(metric));
  const metrics = [...kept, ...added];

  return metrics.length === 0 ? [...previous] : metrics;
}
