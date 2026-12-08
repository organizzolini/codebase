import { Funnel } from "lucide-react";

import { TITLE } from "../../../components/querying/query-bar/components/filter-strip/filter-strip.constants";
import { useFilterCascader } from "../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader";
import { useSelectQuery } from "../../query/use-select-query/use-select-query";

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

  // 🪝 Hooks
  const { value: columns } = useSelectQuery(layout, data);
  const { fields, offered, onChange, query } = useFilterScope({
    columns,
    effectiveFilter,
    facets: data,
    layout,
    views,
  });
  const cascader = useFilterCascader();
  const menu = useFilterOpener({ cascader, fields, offered, onChange, query });
  const { createValueMenu, createValueSegment } = useFilterValue({ cascader });
  const { createFilterFacets, listFacetNames } = useFilterFacets();

  // 🏗 Setup
  const facets = createFilterFacets(query, {
    createValueMenu,
    createValueSegment,
    date,
    fields,
    fold,
    offered,
    onChange,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets,
    hint: undefined,
    icon: Funnel,
    menu,
    names: listFacetNames(facets),
    title: TITLE,
  };
}
