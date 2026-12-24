import { isMetricName } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_COLUMN_IDS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { SORT_KEYS, SORT_OPTIONS } from "../../query-string.constants";

import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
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
  catalog: Readonly<MetricCatalog>,
): CalendarSearch {
  const isDefault =
    columns.length === 0 ||
    JSON.stringify(columns) === JSON.stringify(DEFAULT_COLUMN_IDS);
  const select = [
    ...(isDefault ? [] : columns),
    ...(previous.select ?? []).filter((name) => isMetricName(catalog, name)),
  ];
  const sort = dropHiddenSorts(
    previous.sort,
    columns.length === 0 ? DEFAULT_COLUMN_IDS : columns,
    catalog,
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
 * The sorts whose column is still shown; the calendar's metrics need none.
 */
function dropHiddenSorts(
  sorts: readonly SortLevelInput[] | undefined,
  columns: readonly string[],
  catalog: Readonly<MetricCatalog>,
): SortLevelInput[] {
  const keys = restrictSortKeys(columns);

  const shown: SortLevelInput[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const sort of sorts ?? []) {
    const shownBy = SORT_KEYS.has(sort.field) ? keys : columns;

    // `duration`, also a column, is read as the column.
    if (isMetricName(catalog, sort.field) || shownBy.includes(sort.field)) {
      shown.push(sort);
    }
  }

  return shown;
}
