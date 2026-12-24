import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { DEFAULT_PAGE_SIZE } from "../../../layouts/components/layout-sections/calendar-reads.constants";
import { PAGE_SIZES } from "../../query-string.constants";
import {
  readSelectedColumns,
  toCalendarQuery,
  toColumnsSearch,
  toQueryString,
} from "../../query-string.utilities";
import { createEventGroupFields } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import type {
  UseCalendarQueryProperties,
  UseCalendarQueryResult,
} from "./use-calendar-query.types";
import type { QueryState } from "@codebase/presentation";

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
    select: (current) => ({
      display: current.display,
      filter: current.filter,
      fold: current.fold,
      group: current.group,
      layout: current.layout,
      page: current.page,
      select: current.select,
      size: current.size,
      sort: current.sort,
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
  // A new view, selection, grouping or sort is a history entry; a look or a filter is not.
  const onChange: UseCalendarQueryResult["onChange"] = (next, edit) => {
    void navigate({
      replace: JSON.stringify(toEntry(next)) === JSON.stringify(toEntry(value)),
      search: (previous) =>
        toQueryString(
          { state: next },
          { ...edit, fields, layout, metricCatalog, previous },
        ),
    });
  };
  const onPageChange: UseCalendarQueryResult["onPageChange"] = ({
    page,
    size,
  }) => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        page: page > 1 ? page : undefined,
        size:
          size === DEFAULT_PAGE_SIZE
            ? undefined
            : PAGE_SIZES.find((offered) => offered === size),
      }),
    });
  };
  const toSearch: UseCalendarQueryResult["toSearch"] = (next, previous) =>
    toQueryString({ state: next }, { fields, layout, metricCatalog, previous });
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
    onPageChange,
    pagination: {
      page: search.page ?? 1,
      size: search.size ?? DEFAULT_PAGE_SIZE,
    },
    toSearch,
    value,
  };
}

// 🔏 Private Functions

/** What of a state, when it changes, is a new history entry. */
function toEntry({
  grouping,
  selecting,
  sorting,
  viewing,
}: QueryState): unknown[] {
  return [grouping, selecting, sorting, viewing];
}
