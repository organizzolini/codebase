import { Funnel } from "lucide-react";

import { TITLE } from "../../filter-strip.constants";

import { useFilterCascader } from "./hooks/use-filter-cascader/use-filter-cascader";
import { useFilterFacets } from "./hooks/use-filter-facets/use-filter-facets";
import { useFilterOpener } from "./hooks/use-filter-opener/use-filter-opener";
import { useFilterScope } from "./hooks/use-filter-scope/use-filter-scope";
import { useFilterValue } from "./hooks/use-filter-value/use-filter-value";

import type {
  UseFilterStripOptions,
  UseFilterStripResult,
} from "./use-filter-strip.types";

// 🧩 Hook

/**
 * Gives the Filter strip's model: its tree of values to tick and one facet for each rule, finished or not.
 */
export function useFilterStrip(
  options: Readonly<UseFilterStripOptions>,
): UseFilterStripResult {
  const {
    date,
    effectiveFilter,
    facets: data,
    fold,
    layout,
    views = [],
  } = options;
  const isSkyfield = layout === "skyfield";

  // 🪝 Hooks
  const { fields, onChange, query } = useFilterScope({
    effectiveFilter,
    facets: isSkyfield ? [] : data,
    views: isSkyfield ? [] : views,
  });
  const cascader = useFilterCascader();
  const menu = useFilterOpener({
    cascader,
    fields: isSkyfield ? [] : fields,
    onChange,
    query,
  });
  const { createValueMenu, createValueSegment } = useFilterValue({ cascader });
  const { createFilterFacets, listFacetNames } = useFilterFacets();

  // 🏗 Setup
  const facets = createFilterFacets(query, {
    createValueMenu,
    createValueSegment,
    date,
    dateOnly: isSkyfield,
    fields,
    fold,
    onChange,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets,
    hint: isSkyfield ? "Choose a date to view the skyfield." : undefined,
    icon: Funnel,
    menu,
    names: listFacetNames(facets),
    title: TITLE,
  };
}
