import {
  parseFoldedStrips,
  toFoldSearch,
} from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

import type { SortLevelInput } from "../../graphql/generated/operations";
import type { CalendarSearch } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { QueryState } from "@codebase/presentation";

// 🌎 Public Functions

/** The sort a link naming none stands for. */
export function defaultSort(): SortLevelInput[] {
  return [{ field: "group", order: "ASCENDING" }];
}

/** The shared strips' state of a link. */
export function toCalendarQuery(
  search: Readonly<CalendarSearch>,
  { layout }: Readonly<{ layout: string }>,
): { state: QueryState } {
  const folded = parseFoldedStrips(search.fold);

  return {
    state: {
      display: [],
      layout,
      ...(folded.length === 0 ? {} : { folded }),
      ...(search.sort === undefined
        ? {}
        : { sorting: { levels: search.sort } }),
    },
  };
}

/** The link of a state over the previous one; a new sort returns to the first page. */
export function toQueryString(
  { state }: Readonly<{ state: QueryState }>,
  { previous }: Readonly<{ previous: CalendarSearch }>,
): CalendarSearch {
  const sort = toSortSearch(state.sorting?.levels);
  const isSortChanged =
    JSON.stringify(sort) !== JSON.stringify(toSortSearch(previous.sort));

  return {
    ...previous,
    fold: toFoldSearch(parseFoldedStrips(state.folded?.join(","))),
    page: isSortChanged ? undefined : previous.page,
    sort,
  };
}

// 🔏 Private Functions

/** Whether the levels are the default sort and nothing else. */
function isDefaultSort(levels: readonly SortLevelInput[]): boolean {
  return JSON.stringify(levels) === JSON.stringify(defaultSort());
}

/** The link's sort: none for no level, or for the default alone. */
function toSortSearch(
  levels: readonly SortLevelInput[] | undefined,
): SortLevelInput[] | undefined {
  if (levels === undefined || levels.length === 0) return undefined;

  return isDefaultSort(levels) ? undefined : [...levels];
}
