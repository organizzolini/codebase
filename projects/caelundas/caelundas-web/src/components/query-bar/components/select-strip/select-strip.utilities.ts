import { isMetricName } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_COLUMN_IDS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { SORT_LOOKS, SORT_OPTIONS } from "../../query-string.constants";

import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type { EventFieldFragment } from "../../../calendar-frame/events-api.types";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { EventFieldLook, EventFieldOption } from "./select-strip.types";

// 🌎 Public Functions

/**
 * The event fields a menu offers, each by the answer's name: those the site draws first, in its order.
 */
export function listEventFieldOptions(
  fields: readonly EventGroupField[],
  looks: readonly EventFieldLook[],
  flag: "isSelectable" | "isSortable",
): EventFieldOption[] {
  const answered = new Map<string, EventFieldFragment>();

  for (const { eventField } of fields) {
    if (eventField?.[flag]) answered.set(eventField.slug, eventField);
  }

  const drawn = new Map(looks);
  const options: EventFieldOption[] = [];

  for (const slug of new Set([...drawn.keys(), ...answered.keys()])) {
    const field = answered.get(slug);

    if (field === undefined) continue;

    options.push({
      icon: field.icon ?? "text",
      note: field.note ?? "",
      ...drawn.get(slug),
      name: field.name,
      slug,
    });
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
    // `duration`, also a column, is read as the column.
    if (isMetricName(catalog, sort.field) || keys.includes(sort.field)) {
      shown.push(sort);
    }
  }

  return shown;
}
