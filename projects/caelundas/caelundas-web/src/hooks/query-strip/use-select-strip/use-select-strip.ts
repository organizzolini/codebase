import { MousePointer2 } from "lucide-react";

import { TITLE } from "../../../components/querying/query-bar/components/select-strip/select-strip.constants";
import { isMetricLayout } from "../../layouts/use-layout-parameters/layout-names.utilities";
import { useFacetTree } from "../../query/use-facet-tree/use-facet-tree";
import { useSelectQuery } from "../../query/use-select-query/use-select-query";

import { useSelectColumns } from "./hooks/use-select-columns/use-select-columns";
import { useSelectMetrics } from "./hooks/use-select-metrics/use-select-metrics";

import type {
  UseSelectStripProperties,
  UseSelectStripResult,
} from "./use-select-strip.types";

// 🧩 Hook

/**
 * Gives the Select strip's model: the table's columns or the chart layouts' metrics, by layout.
 */
export function useSelectStrip(
  properties: Readonly<UseSelectStripProperties>,
): UseSelectStripResult {
  const { facets, fold, layout } = properties;

  // 🪝 Hooks
  const { fields, items: tags } = useFacetTree({
    capability: "select",
    facets: facets ?? [],
  });
  const columnsQuery = useSelectQuery("table", facets);
  const metricsQuery = useSelectQuery(
    isMetricLayout(layout) ? layout : "charts",
  );
  const columns = useSelectColumns({
    fields,
    fold: fold?.onFold,
    onChange: columnsQuery.onChange,
    tags,
    value: columnsQuery.value,
  });
  const metrics = useSelectMetrics({
    fold: fold?.onFold,
    layout,
    onChange: metricsQuery.onChange,
    value: metricsQuery.value,
  });

  // 🏗 Setup
  const chosen = isMetricLayout(layout) ? metrics : columns;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...chosen, hint: undefined, icon: MousePointer2, title: TITLE };
}
