import { useMemo } from "react";

import { useEventGroupTags } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { restrictSortKeys } from "../../../../components/select-strip/select-strip.utilities";
import { defaultGroup } from "../../../../query-string.utilities";
import { useFacetTree } from "../../../use-facet-tree/use-facet-tree";
import { isComparable } from "../../../use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../../use-group-query/use-group-query";
import { LAYOUT_OPTIONS } from "../../../use-layout-parameters/layout-names.constants";
import {
  listKnownViews,
  listTagKeys,
} from "../../use-calendar-query.utilities";

import {
  listFieldRows,
  toDescribeLevel,
  toFilterAttributes,
  toGroupAttributes,
} from "./group-catalog.utilities";
import {
  toCalendarCatalog,
  toViewOptions,
} from "./use-calendar-catalog.utilities";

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
  const columns = useMemo(() => selecting?.attributes ?? [], [selecting]);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected: columns,
  });
  const { items: selectTags } = useFacetTree({ capability: "select", facets });
  const { items: filterRows } = useFacetTree({ capability: "filter", facets });
  const filterCatalog = useMemo(
    () => ({
      attributes: toFilterAttributes(filterRows),
      displays: [],
      layouts: [],
      sorts: [],
      views: [],
    }),
    [filterRows],
  );

  // 🏗 Setup
  const views = useMemo(
    () => toViewOptions(listKnownViews(listTagKeys(fields)), fields),
    [fields],
  );
  const catalog = useMemo(() => {
    const selectable =
      layout === "table" ? listFieldRows(selectTags).map(({ row }) => row) : [];
    const built = toCalendarCatalog({
      comparable: isComparable(levels),
      fields,
      groups: toGroupAttributes(groupRows, selectable),
      keys: layout === "table" ? restrictSortKeys(columns) : undefined,
      layout,
      metricCatalog,
      selectable,
      selected: selecting?.attributes,
      sorting,
      tags,
    });

    return {
      ...built,
      defaultGroup: defaultGroup(fields),
      describeLevel: toDescribeLevel({ fields, summarizeTags }),
      layouts: LAYOUT_OPTIONS,
      views,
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
    views,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog, filterCatalog };
}
