import { useCallback, useMemo } from "react";

import { createEventGroupFields } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readDisplay } from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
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
  const day = search["layout.date"];

  // 🪝 Hooks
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

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...readDisplay(search.display),
    anchor,
    fields,
    firstPosition,
    handleSortChange,
    sort,
  };
}
