import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  readDates,
  readDateView,
  toFilterEdit,
} from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { readOpeningLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { readDisplay } from "../../../../../query-bar/query-string.utilities";
import { parseCalendarDate } from "../use-calendar-days/calendar-days.utilities";

import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type { LevelsGrouping } from "../../../../../calendar-frame/events-api.types";
import type {
  UseIndexCalendarOptions,
  UseIndexCalendarResult,
} from "./use-index-calendar.types";
import type { QueryFilterRule } from "@codebase/presentation";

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
  const { day } = readDateView(readDates(search.filtering?.rules), opening);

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
  // The event menu writes through the strips' writer, so the link has one.
  const handlers = useMemo(
    () => ({
      handleFilterChange: (rules: QueryFilterRule[]): void => {
        const { dates, rules: narrowing } = toFilterEdit(rules);

        onChange({ ...value, filtering: { rules: narrowing } }, { dates });
      },
      handleFilterClear: (): void => {
        // The days shown stay; only the rules narrowing them go.
        onChange({ ...value, filtering: { rules: [] } });
      },
      handleGroupingChange: (grouping: LevelsGrouping): void => {
        onChange({ ...value, grouping });
      },
      // The table's headers and the Charts layout still hand over no sorts as `undefined`.
      handleSortChange: (next: readonly SortLevelInput[] | undefined): void => {
        onChange({ ...value, sorting: next && { levels: next } });
      },
    }),
    [onChange, value],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...readDisplay(search.display),
    anchor,
    fields,
    firstPosition,
    ...handlers,
    sort,
  };
}
