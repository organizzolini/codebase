import { useMemo } from "react";

import { useEventGroupTags } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { defaultGroup } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { isMetricLayout } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { restrictSortKeys } from "../../../../query-string.utilities";
import { useFacetTree } from "../../../use-facet-tree/use-facet-tree";
import { isComparable } from "../../../use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../../use-group-query/use-group-query";

import { toCatalogGroups, toDescribeLevel } from "./group-catalog.utilities";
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
  const { value: levels } = useGroupQuery();
  const { summarizeTags } = useEventGroupTags();
  const { items: groupRows } = useFacetTree({
    capability: "group",
    facets,
    layout,
  });
  const columns = useMemo(() => selecting ?? [], [selecting]);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected: columns,
  });
  const { items: selectTags } = useFacetTree({ capability: "select", facets });

  // 🏗 Setup
  const catalog = useMemo(() => {
    const built = toCalendarCatalog({
      comparable: isComparable(levels),
      fields,
      keys: layout === "table" ? restrictSortKeys(columns) : undefined,
      layout,
      metricCatalog,
      metrics: isMetricLayout(layout) ? selecting : undefined,
      selectTags,
      sorting,
      tags,
    });

    // Built side by side here, which keeps the call stacks shallow.
    const standing = defaultGroup(fields);

    return {
      ...built,
      defaultGroup: standing,
      describeLevel: toDescribeLevel({ fields, standing, summarizeTags }),
      groups: toCatalogGroups(groupRows),
    };
  }, [
    columns,
    fields,
    groupRows,
    layout,
    levels,
    summarizeTags,
    metricCatalog,
    selecting,
    selectTags,
    sorting,
    tags,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog };
}
