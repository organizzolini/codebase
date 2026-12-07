import { METRIC_BRANCHES } from "../../../../../components/layouts/metrics/metrics.constants";
import { parseMetrics } from "../../../../../components/layouts/metrics/metrics.utilities";
import { useChipMenu } from "../../../../controls/use-chip-menu/use-chip-menu";
import { useMetricCatalog } from "../../../../layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSelectQuery } from "../../../../query/use-select-query/use-select-query";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import type {
  UseMetricSelectStripProperties,
  UseMetricSelectStripResult,
} from "./use-metric-select-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Resolves the metrics a layout measures from the link and the catalog, and writes the picks, moves and removals of the Select strip.
 */
export function useMetricSelectStrip(
  properties: Readonly<UseMetricSelectStripProperties>,
): UseMetricSelectStripResult {
  const { layout } = properties;

  // 🪝 Hooks
  const { getMetricOptions, resolveMetrics } = useMetricValues();
  const { catalog } = useMetricCatalog();
  const { moveListItem } = useChipMenu();
  const { onChange: handleMetricsChange, value: linked } = useSelectQuery(
    layout ?? "charts",
  );
  const metrics = resolveMetrics(catalog, layout, linked);
  const items = getMetricOptions(catalog, layout);

  // 🏗 Setup
  const expanded = METRIC_BRANCHES.map((branch) => branch.value);
  const value = toMetricValue(metrics, items);

  // 💪 Handlers
  const handlePick = (next: readonly string[]): void => {
    handleMetricsChange(toMetricList(next, metrics));
  };
  const handleMove = (index: number, step: -1 | 1): void => {
    handleMetricsChange(moveListItem(metrics, index, step));
  };
  const handleOnly = (metric: string): void => {
    handleMetricsChange([metric]);
  };
  const handleRemove = (index: number): void => {
    handleMetricsChange(metrics.filter((_entry, at) => at !== index));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    catalog,
    expanded,
    handleMove,
    handleOnly,
    handlePick,
    handleRemove,
    items,
    metrics,
    value,
  };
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

/**
 * What to tick in the list: the metrics, and each branch whose metrics are all among them, so its box shows ticked.
 */
function toMetricValue(
  metrics: readonly string[],
  branches: readonly CascaderNode[],
): string[] {
  const value = [...metrics];

  for (const branch of branches) {
    const children = branch.children ?? [];

    if (
      children.length > 0 &&
      children.every((child) => metrics.includes(child.value))
    ) {
      value.push(branch.value);
    }
  }

  return value;
}
