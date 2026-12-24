import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";

import {
  readDateView,
  toFilterSearch,
} from "../../../../../query-bar/components/date-facet/date-facet.utilities";
import { createEventGroupFields } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readOpeningLayout } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { DATE_FIELD } from "../../../../../query-bar/query-string.constants";
import { readDisplay } from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type { FilterRule } from "../../../../../calendar-frame/events-api.types";
import type {
  UseIndexCalendarOptions,
  UseIndexCalendarResult,
} from "./use-index-calendar.types";

// 🧩 Hook

/**
 * Derives the anchor date, display flags, group fields, and sort state for `IndexCalendar`.
 */
export function useIndexCalendar(
  options: Readonly<UseIndexCalendarOptions>,
): UseIndexCalendarResult {
  const {
    facets = [],
    layout = "calendar-month",
    page,
    query,
    search = {},
  } = options;
  const { onChange, value } = query;
  const opening = readOpeningLayout(search.layout);
  const { day } = readDateView(search.filter, opening);

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const firstPosition =
    page === null || page === undefined
      ? undefined
      : (page.page - 1) * page.limit + 1;
  const sort = value.sorting?.levels;

  // 💪 Handlers
  // The table's headers and the Charts layout still hand over no sorts as `undefined`.
  const handleSortChange = useCallback(
    (next: readonly SortLevelInput[] | undefined): void => {
      onChange({ ...value, sorting: next && { levels: next } });
    },
    [onChange, value],
  );

  // A filter edit keeps the history entry and starts from the first page.
  const handleFilterChange = useCallback(
    (rules: FilterRule[]): void => {
      void navigate({
        replace: true,
        search: (previous) => toFilterSearch(previous, rules, layout),
      });
    },
    [layout, navigate],
  );
  const handleFilterClear = useCallback((): void => {
    // The days shown stay; only the rules narrowing them go.
    void navigate({
      replace: true,
      search: (previous) => ({
        ...previous,
        filter:
          previous.filter?.filter(({ field }) => field === DATE_FIELD) ?? [],
        page: undefined,
      }),
    });
  }, [navigate]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...readDisplay(search.display),
    anchor,
    fields,
    firstPosition,
    handleFilterChange,
    handleFilterClear,
    handleSortChange,
    sort,
  };
}
