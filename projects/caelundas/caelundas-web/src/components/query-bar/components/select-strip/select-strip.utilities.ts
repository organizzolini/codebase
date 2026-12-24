import { DEFAULT_COLUMN_IDS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import {
  METRIC_SORT_PATTERN,
  SORT_KEYS,
  SORT_OPTIONS,
} from "../../query-string.constants";

import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type { EventGroupField } from "../../hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

// 🌎 Public Functions

/** The sort keys the columns allow: Tag order, Count, and each column's own. */
export function restrictSortKeys(
  columns: readonly string[],
): readonly string[] {
  const keys: string[] = [];

  for (const { slug } of SORT_OPTIONS) {
    if (slug === "group" || slug === "count" || columns.includes(slug)) {
      keys.push(slug);
    }
  }

  return keys;
}

/**
 * The link showing these columns: metrics stay, a hidden column's sort goes, and the first page returns.
 */
export function toColumnsSearch(
  previous: Readonly<CalendarSearch>,
  columns: readonly string[],
  fields: readonly EventGroupField[],
): CalendarSearch {
  const isDefault =
    columns.length === 0 ||
    JSON.stringify(columns) === JSON.stringify(DEFAULT_COLUMN_IDS);
  const select = [
    ...(isDefault ? [] : columns),
    ...(previous.select ?? []).filter((name) => METRIC_SORT_PATTERN.test(name)),
  ];
  const sort = dropHiddenSorts(
    previous.sort,
    columns.length === 0 ? DEFAULT_COLUMN_IDS : columns,
    fields,
  );

  return {
    ...previous,
    page: undefined,
    select: select.length === 0 ? undefined : select,
    sort: sort.length === 0 ? undefined : sort,
  };
}

// 🔏 Private Functions

/**
 * The sorts whose column, or tag column, is still shown; the calendar's metrics need none.
 */
function dropHiddenSorts(
  sorts: readonly SortLevelInput[] | undefined,
  columns: readonly string[],
  fields: readonly EventGroupField[],
): SortLevelInput[] {
  const keys = restrictSortKeys(columns);
  const tags: string[] = [];

  // A shown root offers all its tags; else only its shown ones.
  for (const { id, nodes } of fields) {
    const isShown = columns.includes(id);

    for (const node of nodes) {
      if (isShown || columns.includes(node.id)) tags.push(id, node.id);
    }

    if (isShown) tags.push(id);
  }

  return (sorts ?? []).filter(
    ({ field }) =>
      // `duration`, also a column, is read as the column.
      METRIC_SORT_PATTERN.test(field) ||
      (SORT_KEYS.has(field) ? keys.includes(field) : tags.includes(field)),
  );
}
