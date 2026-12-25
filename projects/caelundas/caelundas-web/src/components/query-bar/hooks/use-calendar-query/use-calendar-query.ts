import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { useMetricCatalog } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { toColumnsSearch } from "../../components/select-strip/select-strip.utilities";
import { PAGE_SIZES } from "../../query-string.constants";
import {
  defaultPage,
  readSelectedColumns,
  toCalendarQuery,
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
  const { facets, layout } = properties;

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
  const value = toCalendarQuery(search, {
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
        toQueryString(next, {
          ...edit,
          fields,
          layout,
          metricCatalog,
          previous,
        }),
    });
  };
  const onPageChange: UseCalendarQueryResult["onPageChange"] = ({
    page,
    size,
  }) => {
    const standard = defaultPage();

    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        page: page > standard.page ? page : undefined,
        size:
          size === standard.size
            ? undefined
            : PAGE_SIZES.find((offered) => offered === size),
      }),
    });
  };
  const toSearch: UseCalendarQueryResult["toSearch"] = (next, previous) =>
    toQueryString(next, { fields, layout, metricCatalog, previous });
  const onColumnsChange: UseCalendarQueryResult["onColumnsChange"] = (
    columns,
  ) => {
    void navigate({
      replace: false,
      search: (previous) => toColumnsSearch(previous, columns, metricCatalog),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns:
      layout === "table"
        ? readSelectedColumns(search.select, metricCatalog)
        : undefined,
    onChange,
    onColumnsChange,
    onPageChange,
    pagination: {
      page: search.page ?? defaultPage().page,
      size: search.size ?? defaultPage().size,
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
