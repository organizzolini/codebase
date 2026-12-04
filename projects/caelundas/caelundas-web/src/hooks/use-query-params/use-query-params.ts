import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { createEventGroupFields } from "../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import {
  dropHiddenSorts,
  getSelectedColumnIds,
} from "../../components/querying/query-bar/components/select-strip/select-strip-scope.utilities";

import { toFilterSearch, toGroupSearch } from "./use-query-params.utilities";

import type { EventFacet } from "../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterQuery } from "../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  QueryParameters,
  UseQueryParamsResult,
} from "./use-query-params.types";

// 🧩 Hook

/**
 * Writes the query strips' link changes in one place; the filter replaces the history entry, so edits do not fill it.
 */
export function useQueryParams(
  facets: readonly EventFacet[] = [],
  options: Readonly<{
    effectiveFilter?: EventFilterQuery | undefined;
    unoffered?: Partial<QueryParameters> | undefined;
  }> = {},
): UseQueryParamsResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER, unoffered } = options;
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup

  // 💪 Handlers
  const updateSearch = (
    change: Partial<QueryParameters>,
    replace = false,
  ): void => {
    void navigate({
      replace,
      search: (previous) => ({ ...previous, ...change }),
    });
  };

  // ♻️ Lifecycle
  // A link naming a tag a menu leaves out is rewritten without it, in place.
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({
        replace: true,
        search: (previous) => ({ ...previous, ...unoffered }),
      });
    }
  }, [navigate, unoffered]);

  // 🎁 Result
  return {
    handleColumnsChange: (columns) => {
      // A column no longer shown keeps no sort, in the same history entry.
      void navigate({
        replace: false,
        search: (previous) => ({
          ...previous,
          page: undefined,
          "select.columns": columns,
          sort: dropHiddenSorts(
            previous.sort,
            getSelectedColumnIds(columns),
            fields,
          ),
        }),
      });
    },
    handleFilterChange: (filter) => {
      // A group-owned rule edited or removed here moves its Group level too.
      void navigate({
        replace: true,
        search: (previous) => ({
          ...toFilterSearch(previous, filter, effectiveFilter),
          page: undefined,
        }),
      });
    },
    handleFoldChange: (fold) => {
      updateSearch({ fold }, true);
    },
    handleGroupingChange: (group) => {
      // The tags a level picks are mirrored as filter rules in the same entry.
      void navigate({
        replace: false,
        search: (previous) => ({
          ...toGroupSearch(previous, group, { effectiveFilter, fields }),
          page: undefined,
        }),
      });
    },
    handleMetricsChange: (metrics) => {
      // No metrics are the layout's defaults, so the link drops an empty list.
      updateSearch({
        "select.metrics": metrics?.length === 0 ? undefined : metrics,
      });
    },
    handlePageChange: (page) => {
      updateSearch({ page: page <= 1 ? undefined : page });
    },
    handlePageSizeChange: (size) => {
      // A new size starts over at the first page.
      updateSearch({ page: undefined, "page.size": size });
    },
    handleSortChange: (sort) => {
      // No sort is the default, so the link drops an empty list; the sort decides which rows each page holds, so it starts over.
      updateSearch({
        page: undefined,
        sort: sort?.length === 0 ? undefined : sort,
      });
    },
    handleViewSelect: ({ filter, group, sort }) => {
      // A view sets the filter, group and sort alone: the days, layout and display stay.
      updateSearch({ filter, group, page: undefined, sort });
    },
  };
}
