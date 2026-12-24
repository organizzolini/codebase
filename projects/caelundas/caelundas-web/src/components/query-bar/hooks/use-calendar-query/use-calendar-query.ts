import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { createEventGroupFields } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  readSelectedColumns,
  toCalendarQuery,
  toColumnsSearch,
  toQueryString,
} from "../../query-string.utilities";

import type {
  UseCalendarQueryProperties,
  UseCalendarQueryResult,
} from "./use-calendar-query.types";

// 🧩 Hook

/**
 * Reads the link as the shared strips' state and writes their changes: new sorts and selections as history entries, folding and display in place.
 */
export function useCalendarQuery(
  properties: Readonly<UseCalendarQueryProperties>,
): UseCalendarQueryResult {
  const { facets } = properties;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const search = useSearch({
    from: "/",
    select: ({ display, filter, fold, group, layout, select, sort }) => ({
      display,
      filter,
      fold,
      group,
      layout,
      select,
      sort,
    }),
    structuralSharing: true,
  });
  const { catalog: metricCatalog } = useMetricCatalog();
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const layout = properties.layout ?? search.layout ?? "calendar-month";
  const { state: value } = toCalendarQuery(search, {
    fields,
    layout,
    metricCatalog,
  });

  // 💪 Handlers
  // A new selection, grouping or sort is a history entry; a look or a filter is not.
  const onChange: UseCalendarQueryResult["onChange"] = (next) => {
    void navigate({
      replace:
        JSON.stringify([next.grouping, next.selecting, next.sorting]) ===
        JSON.stringify([value.grouping, value.selecting, value.sorting]),
      search: (previous) =>
        toQueryString(
          { state: next },
          { fields, layout, metricCatalog, previous },
        ),
    });
  };
  const onColumnsChange: UseCalendarQueryResult["onColumnsChange"] = (
    columns,
  ) => {
    void navigate({
      replace: false,
      search: (previous) => toColumnsSearch(previous, columns, fields),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns:
      layout === "table" ? readSelectedColumns(search.select) : undefined,
    onChange,
    onColumnsChange,
    value,
  };
}
