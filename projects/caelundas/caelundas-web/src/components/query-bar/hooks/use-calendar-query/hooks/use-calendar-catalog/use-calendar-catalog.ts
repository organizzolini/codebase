import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { isComparable } from "../../../../components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../../../components/group-strip/hooks/use-group-query/use-group-query";
import { isMetricLayout } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { restrictSortKeys } from "../../../../query-string.utilities";
import { useFacetTree } from "../../../use-facet-tree/use-facet-tree";

import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type {
  UseCalendarCatalogProperties,
  UseCalendarCatalogResult,
} from "./use-calendar-catalog.types";

// 🧩 Hook

/**
 * Gives the shared strips' catalog of a layout; the table sorts only by what its columns show.
 */
export function useCalendarCatalog(
  properties: Readonly<UseCalendarCatalogProperties>,
): UseCalendarCatalogResult {
  const { facets, layout, selecting, sorting } = properties;

  // 🪝 Hooks
  const { catalog: metricCatalog } = useMetricCatalog();
  const { value: levels } = useGroupQuery({ layout });
  const columns = useMemo(() => selecting ?? [], [selecting]);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected: columns,
  });
  const { items: selectTags } = useFacetTree({ capability: "select", facets });

  // 🏗 Setup
  const catalog = useMemo(
    () =>
      toCalendarCatalog({
        comparable: isComparable(levels),
        fields,
        keys: layout === "table" ? restrictSortKeys(columns) : undefined,
        layout,
        metricCatalog,
        metrics: isMetricLayout(layout) ? selecting : undefined,
        selectTags,
        sorting,
        tags,
      }),
    [
      columns,
      fields,
      layout,
      levels,
      metricCatalog,
      selecting,
      selectTags,
      sorting,
      tags,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog };
}
