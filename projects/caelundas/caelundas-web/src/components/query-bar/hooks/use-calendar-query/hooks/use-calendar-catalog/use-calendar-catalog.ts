import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { defaultGroup } from "../../../../query-string.utilities";
import { isComparable } from "../../../use-group-query/event-group-layouts.utilities";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  listAttributeKeys,
  listKnownViews,
} from "../../use-calendar-query.utilities";

import {
  expandQuery,
  toLayoutAttributes,
} from "./calendar-attributes.utilities";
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
  const { attributes, facets, grouping, layout, selecting, sorting } =
    properties;

  // 🪝 Hooks
  const { catalog: metricCatalog } = useMetricCatalog();
  const { standing, views } = useMemo(() => {
    const fields = createEventGroupFields(facets);

    return {
      standing: defaultGroup(fields).levels,
      views: toViewOptions(listKnownViews(listAttributeKeys(fields))),
    };
  }, [facets]);
  const offered = useMemo(
    () =>
      toLayoutAttributes(attributes, {
        columns: selecting?.attributes,
        layout,
      }),
    [attributes, layout, selecting],
  );
  const catalog = useMemo(() => {
    const levels = grouping?.levels;
    const expanded = expandQuery(
      { grouping: levels && { levels: [...levels] } },
      offered,
    );

    return toCalendarCatalog({
      attributes: offered,
      comparable: isComparable(expanded.grouping?.levels ?? []),
      layout,
      metricCatalog,
      selected: selecting?.metrics,
      sorting,
      standing,
      views,
    });
  }, [
    grouping,
    layout,
    metricCatalog,
    offered,
    selecting,
    sorting,
    standing,
    views,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog };
}
