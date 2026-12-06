import { moveListItem } from "../../../../../components/controls/chip/components/chip-menu/chip-menu.utilities";
import { METRIC_BRANCHES } from "../../../../../components/layouts/metrics/metrics.constants";
import {
  getMetricOptions,
  resolveMetrics,
} from "../../../../../components/layouts/metrics/metrics.utilities";
import { useMetricCatalog } from "../../../../layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSelecting } from "../use-selecting/use-selecting";

import {
  toMetricList,
  toMetricValue,
} from "./use-metric-select-strip.utilities";

import type {
  UseMetricSelectStripProperties,
  UseMetricSelectStripResult,
} from "./use-metric-select-strip.types";

// 🧩 Hook

/**
 * Resolves the metrics a layout measures from the link and the catalog, and writes the picks, moves and removals of the Select strip.
 */
export function useMetricSelectStrip(
  properties: Readonly<UseMetricSelectStripProperties>,
): UseMetricSelectStripResult {
  const { layout } = properties;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { handleMetricsChange, metrics: linked } = useSelecting();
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
