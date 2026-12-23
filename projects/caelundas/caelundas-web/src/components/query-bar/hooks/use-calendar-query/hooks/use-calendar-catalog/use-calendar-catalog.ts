import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { resolveMetrics } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options.utilities";
import { isMetricLayout } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useSelectStripScope } from "../../../../components/select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope";
import { useSelectQuery } from "../../../../components/select-strip/hooks/use-select-query/use-select-query";
import { useFacetTree } from "../../../use-facet-tree/use-facet-tree";

import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type {
  UseCalendarCatalogProperties,
  UseCalendarCatalogResult,
} from "./use-calendar-catalog.types";

// 🧩 Hook

/**
 * Gives the shared strips' catalog of a layout; the table offers only what its columns show.
 */
export function useCalendarCatalog(
  properties: Readonly<UseCalendarCatalogProperties>,
): UseCalendarCatalogResult {
  const { facets, layout, sorting } = properties;

  // 🪝 Hooks
  const { catalog: metricCatalog } = useMetricCatalog();
  const { getSelectedColumnIds, restrictSortKeys } = useSelectStripScope();
  const { value: selected } = useSelectQuery(layout, facets);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected,
  });

  // 🏗 Setup
  const catalog = useMemo(
    () =>
      toCalendarCatalog({
        fields,
        keys:
          layout === "table"
            ? restrictSortKeys(getSelectedColumnIds(selected))
            : undefined,
        layout,
        metricCatalog,
        metrics: isMetricLayout(layout)
          ? resolveMetrics(metricCatalog, layout, selected)
          : undefined,
        sorting,
        tags,
      }),
    [
      fields,
      getSelectedColumnIds,
      layout,
      metricCatalog,
      restrictSortKeys,
      selected,
      sorting,
      tags,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog };
}
