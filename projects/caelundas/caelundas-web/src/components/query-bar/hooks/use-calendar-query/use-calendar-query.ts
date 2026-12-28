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
import { readTimelineScale } from "../use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { toLayoutOptionSlug } from "../use-layout-parameters/layout-names.utilities";

import type {
  UseCalendarQueryProperties,
  UseCalendarQueryResult,
} from "./use-calendar-query.types";
import type { QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the link as the shared strips' state and writes their changes: new sorts and selections as history entries, display in place.
 */
export function useCalendarQuery(
  properties: Readonly<UseCalendarQueryProperties>,
): UseCalendarQueryResult {
  const { attributes, facets, layout } = properties;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const search = useSearch({
    from: "/",
    select: (current) => ({
      display: current.display,
      filtering: current.filtering,
      grouping: current.grouping,
      layout: current.layout,
      pagination: current.pagination,
      selecting: current.selecting,
      sorting: current.sorting,
    }),
    structuralSharing: true,
  });
  const { catalog: metricCatalog } = useMetricCatalog();
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const value = {
    ...toCalendarQuery(search, { attributes, fields, layout, metricCatalog }),
    layout: toLayoutOptionSlug(
      layout,
      readTimelineScale(search.filtering?.rules),
    ),
  };

  // 💪 Handlers
  // A new view, selection, grouping or sort is a history entry; a look or a filter is not.
  const onChange: UseCalendarQueryResult["onChange"] = (next, edit) => {
    void navigate({
      replace: JSON.stringify(toEntry(next)) === JSON.stringify(toEntry(value)),
      search: (previous) =>
        toQueryString(next, {
          ...edit,
          attributes,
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
        pagination:
          page === standard.page && size === standard.size
            ? undefined
            : {
                page,
                size:
                  PAGE_SIZES.find((offered) => offered === size) ??
                  standard.size,
              },
      }),
    });
  };
  const toSearch: UseCalendarQueryResult["toSearch"] = (next, previous) =>
    toQueryString(next, {
      attributes,
      fields,
      layout,
      metricCatalog,
      previous,
    });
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
      layout === "table" ? readSelectedColumns(search.selecting) : undefined,
    onChange,
    onColumnsChange,
    onPageChange,
    pagination: search.pagination ?? defaultPage(),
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
