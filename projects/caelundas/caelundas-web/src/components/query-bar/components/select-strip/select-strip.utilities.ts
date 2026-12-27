import { isMetricName } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_COLUMN_IDS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { toFirstPage } from "../../hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import {
  ROOT_PREFIX,
  SORT_LOOKS,
  SORT_OPTIONS,
} from "../../query-string.constants";

import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { EventFieldLook, EventFieldOption } from "./select-strip.types";

// 🌎 Public Functions

/**
 * The event fields a menu offers, by the answer's names: only those the site draws and so can read.
 */
export function listEventFieldOptions(
  fields: readonly EventGroupField[],
  looks: readonly EventFieldLook[],
  flag: "isSelectable" | "isSortable",
): EventFieldOption[] {
  const names = new Map<string, string>();

  for (const { eventField } of fields) {
    if (eventField?.[flag]) names.set(eventField.slug, eventField.name);
  }

  const options: EventFieldOption[] = [];

  for (const [slug, look] of looks) {
    const name = names.get(slug);

    if (name !== undefined) options.push({ ...look, name, slug });
  }

  return options;
}

/** What groups can be ordered by: the order of the answer, name and count, then each event field. */
export function listSortOptions(
  fields: readonly EventGroupField[],
): EventFieldOption[] {
  return [
    ...SORT_OPTIONS,
    ...listEventFieldOptions(fields, SORT_LOOKS, "isSortable"),
  ];
}

/** The sorts the columns allow: Attribute order, Count, and each column's own. */
export function restrictSortKeys(
  columns: readonly string[],
): readonly string[] {
  return ["group", "count", ...columns];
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
  const attributes = isDefault ? [] : columns;
  const metrics = previous.selecting?.metrics;
  const sort = dropHiddenSorts(
    previous.sorting?.levels,
    columns.length === 0 ? DEFAULT_COLUMN_IDS : columns,
    catalog,
  );

  return {
    ...previous,
    pagination: toFirstPage(previous.pagination),
    selecting: toSelecting(attributes, metrics),
    sorting: sort.length === 0 ? undefined : { levels: sort },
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
    // `duration`, also a column, is read as the column. A root sorts by
    // whatever of its attributes the table shows.
    if (
      isMetricName(catalog, sort.field) ||
      keys.includes(sort.field) ||
      sort.field.startsWith(ROOT_PREFIX)
    ) {
      shown.push(sort);
    }
  }

  return shown;
}

/** The link's selection; none when it names no column, attribute or metric. */
function toSelecting(
  attributes: readonly string[],
  metrics: readonly string[] | undefined,
): CalendarSearch["selecting"] {
  if (attributes.length === 0 && metrics === undefined) return undefined;

  return {
    attributes: [...attributes],
    ...(metrics && { metrics: [...metrics] }),
  };
}
