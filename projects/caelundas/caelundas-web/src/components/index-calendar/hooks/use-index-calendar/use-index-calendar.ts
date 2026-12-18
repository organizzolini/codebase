import { useCallback, useMemo } from "react";

import { parseAllDayMode } from "../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities";
import { DEFAULT_CALENDAR_SYMBOLS } from "../../../layouts/components/tag-lead/components/event-glyphs/calendar-symbols.constants";
import { parseCalendarDate } from "../../../layouts/hooks/use-calendar-days/calendar-days.utilities";
import { createEventGroupFields } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useSortQuery } from "../../../query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query";

import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type {
  UseIndexCalendarOptions,
  UseIndexCalendarResult,
} from "./use-index-calendar.types";

// 🧩 Hook

/**
 * Derives the anchor date, display flags, group fields, and sort state for `IndexCalendar`.
 */
export function useIndexCalendar(
  options: Readonly<UseIndexCalendarOptions> = {},
): UseIndexCalendarResult {
  const { facets = [], page, search = {} } = options;
  const day = search["layout.date"];

  // 🪝 Hooks
  const sorting = useSortQuery();
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const firstPosition =
    page === null || page === undefined
      ? undefined
      : (page.page - 1) * page.limit + 1;
  const sort = sorting.isDefault ? undefined : sorting.value;
  const symbols = search["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS;

  // 💪 Handlers
  // The table's headers and the Charts layout still hand over no sorts as `undefined`.
  const handleSortChange = useCallback(
    (next: readonly QuerySortLevel[] | undefined): void => {
      sorting.onChange(next ?? []);
    },
    [sorting],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    allDayMode: parseAllDayMode(search["layout.ad"]),
    anchor,
    colors: search["layout.colors"] !== false,
    compare: search["layout.compare"] === true,
    fields,
    firstPosition,
    handleSortChange,
    sort,
    symbols,
  };
}
