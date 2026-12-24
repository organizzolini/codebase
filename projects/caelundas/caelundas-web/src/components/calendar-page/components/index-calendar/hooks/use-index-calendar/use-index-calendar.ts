import { useCallback, useMemo } from "react";

import {
  readDates,
  readDateView,
  readRules,
} from "../../../../../query-bar/components/date-facet/date-facet.utilities";
import { toQueryRules } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readOpeningLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { readDisplay } from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  EventGrouping,
  FilterRule,
} from "../../../../../calendar-frame/events-api.types";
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
  const { facets = [], page, query, search = {} } = options;
  const { onChange, value } = query;
  const opening = readOpeningLayout(search.layout);
  const { day } = readDateView(search.filter, opening);

  // 🪝 Hooks
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const firstPosition =
    page === null || page === undefined
      ? undefined
      : (page.page - 1) * page.size + 1;
  const sort = value.sorting?.levels;

  // 💪 Handlers
  // The table's headers and the Charts layout still hand over no sorts as `undefined`.
  const handleSortChange = useCallback(
    (next: readonly SortLevelInput[] | undefined): void => {
      onChange({ ...value, sorting: next && { levels: next } });
    },
    [onChange, value],
  );

  // The event menu writes through the strips' writer, so the link has one.
  const handleFilterChange = useCallback(
    (rules: FilterRule[]): void => {
      onChange(
        { ...value, filtering: { rules: toQueryRules(readRules(rules)) } },
        { dates: readDates(rules) ?? null },
      );
    },
    [onChange, value],
  );
  const handleFilterClear = useCallback((): void => {
    // The days shown stay; only the rules narrowing them go.
    onChange({ ...value, filtering: { rules: [] } });
  }, [onChange, value]);
  const handleGroupingChange = useCallback(
    (lists: EventGrouping): void => {
      onChange({ ...value, grouping: { lists } });
    },
    [onChange, value],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...readDisplay(search.display),
    anchor,
    fields,
    firstPosition,
    handleFilterChange,
    handleFilterClear,
    handleGroupingChange,
    handleSortChange,
    sort,
  };
}
