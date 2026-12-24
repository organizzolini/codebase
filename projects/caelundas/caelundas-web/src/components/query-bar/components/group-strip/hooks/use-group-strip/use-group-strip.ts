import { ListTree } from "lucide-react";

import { useFacetTree } from "../../../../hooks/use-facet-tree/use-facet-tree";
import { useQueryStripFacet } from "../../../../hooks/use-query-strip-facet/use-query-strip-facet";
import {
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { TITLE } from "../../group-strip.constants";
import { useGroupQuery } from "../use-group-query/use-group-query";

import { useGroupFacets } from "./hooks/use-group-facets/use-group-facets";
import { useGroupStripReplace } from "./hooks/use-group-strip-replace/use-group-strip-replace";
import { useGroupStripRuns } from "./hooks/use-group-strip-runs/use-group-strip-runs";

import type {
  UseGroupStripProperties,
  UseGroupStripResult,
} from "./use-group-strip.types";

// 🧩 Hook

/**
 * Gives the Group strip's model: its title, tree and one facet for each run of levels, over the link's grouping and the layout's rows.
 */
export function useGroupStrip(
  properties: Readonly<UseGroupStripProperties>,
): UseGroupStripResult {
  const { effectiveFilter, facets: data, fold, layout } = properties;

  // 🪝 Hooks
  const {
    isDefault,
    onChange,
    value: levels,
  } = useGroupQuery(data, { effectiveFilter, layout });
  const { fields, items } = useFacetTree({
    capability: "group",
    facets: data,
    layout,
  });
  const menus = useQueryStripFacet();
  const replace = useGroupStripReplace();
  const runsApi = useGroupStripRuns();

  // 🏗 Setup
  const grouping = isDefault
    ? getDefaultGrouping(fields)
    : resolveEventGrouping(levels, fields);
  const { facets, hint, menu, names } = useGroupFacets({
    fields,
    fold: fold?.onFold,
    grouping,
    isDefault,
    items,
    layout,
    menus,
    onChange,
    replace,
    runsApi,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { facets, hint, icon: ListTree, menu, names, title: TITLE };
}
