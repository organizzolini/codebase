import { useMemo } from "react";

import { useEventGroupAttributes } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-attributes/use-event-group-attributes";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { restrictSortKeys } from "../../../../components/select-strip/select-strip.utilities";
import { defaultGroup } from "../../../../query-string.utilities";
import { useFacetTree } from "../../../use-facet-tree/use-facet-tree";
import { isComparable } from "../../../use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../../use-group-query/use-group-query";
import { LAYOUT_OPTIONS } from "../../../use-layout-parameters/layout-names.constants";
import {
  listAttributeKeys,
  listKnownViews,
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
  const { summarizeAttributes } = useEventGroupAttributes();
  const { items: groupRows } = useFacetTree({
    capability: "group",
    facets,
    layout,
  });
  const columns = useMemo(() => selecting?.attributes ?? [], [selecting]);
  const { fields, items: attributes } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected: columns,
  });
  const { items: selectAttributes } = useFacetTree({
    capability: "select",
    facets,
  });
  const { fields: filterFields, items: filterRows } = useFacetTree({
    capability: "filter",
    facets,
  });
  const filterCatalog = useMemo(
    () => ({
      attributes: toFilterAttributes(filterRows, filterFields),
      displays: [],
      layouts: [],
      sorts: [],
      views: [],
    }),
    [filterFields, filterRows],
  );

  // 🏗 Setup
  const views = useMemo(
    () => toViewOptions(listKnownViews(listAttributeKeys(fields)), fields),
    [fields],
  );
  const catalog = useMemo(() => {
    const selectable =
      layout === "table"
        ? listFieldRows(selectAttributes).map(({ row }) => row)
        : [];
    const built = toCalendarCatalog({
      comparable: isComparable(levels),
      fields,
      groups: toGroupAttributes(groupRows, selectable),
      keys: layout === "table" ? restrictSortKeys(columns) : undefined,
      layout,
      metricCatalog,
      selectable,
      selected: selecting?.attributes,
      sortFields: attributes,
      sorting,
    });

    return {
      ...built,
      defaultGroup: defaultGroup(fields),
      describeLevel: toDescribeLevel({ fields, summarizeAttributes }),
      layouts: LAYOUT_OPTIONS,
      views,
    };
  }, [
    columns,
    fields,
    groupRows,
    layout,
    levels,
    summarizeAttributes,
    metricCatalog,
    selecting,
    selectAttributes,
    sorting,
    attributes,
    views,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog, filterCatalog };
}
