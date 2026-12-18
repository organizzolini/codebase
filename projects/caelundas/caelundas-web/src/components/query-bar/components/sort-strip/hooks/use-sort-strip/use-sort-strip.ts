import { ArrowUpDown } from "lucide-react";
import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { useFacetTree } from "../../../../hooks/use-facet-tree/use-facet-tree";
import { useQueryStripFacet } from "../../../query-strip/components/query-strip-facet/hooks/use-query-strip-facet/use-query-strip-facet";
import { useSelectQuery } from "../../../select-strip/hooks/use-select-query/use-select-query";
import { DEFAULT_SORTS, TITLE } from "../../sort-strip.constants";
import { useSortQuery } from "../use-sort-query/use-sort-query";

import { useSortFacets } from "./hooks/use-sort-facets/use-sort-facets";
import { useSortLevels } from "./hooks/use-sort-levels/use-sort-levels";

import type {
  UseSortStripProperties,
  UseSortStripResult,
} from "./use-sort-strip.types";

// 🧩 Hook

/**
 * Gives the Sort strip's model: its title, tree and one facet for each sort, over the link's sorts and the layout's choices.
 */
export function useSortStrip(
  properties: Readonly<UseSortStripProperties>,
): UseSortStripResult {
  const { facets: data = [], fold, layout } = properties;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const levels = useSortLevels();
  const { createLayoutSortItems } = levels;
  const menus = useQueryStripFacet();
  const { isDefault, onChange, value: sort } = useSortQuery();
  const { value: selected } = useSelectQuery(layout, data);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets: data,
    isLimited: layout === "table",
    selected,
  });
  const items = useMemo(
    () =>
      createLayoutSortItems(
        layout,
        { columns: selected, metrics: selected, tags },
        catalog,
      ),
    [catalog, createLayoutSortItems, layout, selected, tags],
  );

  // 🏗 Setup
  const sorts = isDefault ? DEFAULT_SORTS : sort;
  const { facets, menu, names } = useSortFacets({
    bySlug: catalog.bySlug,
    fields,
    fold: fold?.onFold,
    isDefault,
    items,
    levels,
    menus,
    onChange,
    sorts,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets,
    hint: undefined,
    icon: ArrowUpDown,
    menu,
    names,
    title: TITLE,
  };
}
