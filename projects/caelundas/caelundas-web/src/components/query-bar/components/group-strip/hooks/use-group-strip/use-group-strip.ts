import { ListTree } from "lucide-react";

import { useEventGroupFields } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/hooks/use-event-group-fields/use-event-group-fields";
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

import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { UseEventGroupFieldsResult } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/hooks/use-event-group-fields/use-event-group-fields.types";
import type { EventGroupField } from "../use-group-query/event-groups.types";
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
  const { getRootGrouping } = useEventGroupFields();
  const menus = useQueryStripFacet();
  const replace = useGroupStripReplace();
  const runsApi = useGroupStripRuns();

  // 🏗 Setup
  const { defaultLevels, grouping, rootGrouping } = readGrouping(
    { fields, isDefault, levels },
    getRootGrouping,
  );
  const { facets, hint, menu, names } = useGroupFacets({
    defaultLevels,
    fields,
    fold: fold?.onFold,
    grouping,
    isDefault,
    items,
    layout,
    menus,
    onChange,
    replace,
    rootGrouping,
    runsApi,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { facets, hint, icon: ListTree, menu, names, title: TITLE };
}

// 🔏 Private Functions

/**
 * The grouping the strip draws, its default's levels and the tag roots' grouping.
 */
function readGrouping(
  read: Readonly<{
    fields: readonly EventGroupField[];
    isDefault: boolean;
    levels: readonly EventGroupLevelInput[];
  }>,
  getRootGrouping: UseEventGroupFieldsResult["getRootGrouping"],
): {
  defaultLevels: number[];
  grouping: readonly EventGroupLevelInput[];
  rootGrouping: readonly EventGroupLevelInput[];
} {
  const { fields, isDefault, levels } = read;
  const rootGrouping = getRootGrouping(fields);

  return {
    defaultLevels: [...getDefaultGrouping(fields).keys()],
    grouping: isDefault ? rootGrouping : resolveEventGrouping(levels, fields),
    rootGrouping,
  };
}
