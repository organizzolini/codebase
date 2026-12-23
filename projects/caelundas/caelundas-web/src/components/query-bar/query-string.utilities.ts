import { TOTAL_DURATION_NAME } from "../calendar-frame/events-api.constants";
import { resolveMetrics } from "../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_COLUMN_IDS } from "../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";

import {
  parseFoldedStrips,
  toFoldSearch,
} from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { isMetricLayout } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  COLUMN_NAMES,
  METRIC_SORT_PATTERN,
  SORT_KEYS,
  SORT_OPTIONS,
} from "./query-string.constants";

import type { SortLevelInput } from "../../graphql/generated/operations";
import type { MetricCatalog } from "../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "./components/group-strip/hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QueryState } from "@codebase/presentation";

// 🌎 Public Functions

/** The selection a link naming none of the layout's kind stands for. */
export function defaultSelect(
  layout: LayoutName,
  metricCatalog: Readonly<MetricCatalog>,
): readonly string[] {
  return isMetricLayout(layout)
    ? resolveMetrics(metricCatalog, layout)
    : DEFAULT_COLUMN_IDS;
}

/** The sort a link naming none stands for. */
export function defaultSort(): SortLevelInput[] {
  return [{ field: "group", order: "ASCENDING" }];
}

/** The link's columns and tags, in order; none for the defaults. */
export function readSelectedColumns(
  select: readonly string[] | undefined,
): readonly string[] | undefined {
  const names: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const name of select ?? []) {
    if (!METRIC_SORT_PATTERN.test(name)) names.push(name);
  }

  return names.length === 0 ? undefined : names;
}

/** The link's metrics by slug, in order; none for the defaults. */
export function readSelectedMetrics(
  select: readonly string[] | undefined,
): readonly string[] | undefined {
  const slugs: string[] = [];

  // The API reads `duration` as the column, so the link names the metric in full.
  for (const name of select ?? []) {
    if (METRIC_SORT_PATTERN.test(name)) {
      slugs.push(name === TOTAL_DURATION_NAME ? "duration" : name);
    }
  }

  return slugs.length === 0 ? undefined : slugs;
}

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

/** The shared strips' state of a link. */
export function toCalendarQuery(
  search: Readonly<CalendarSearch>,
  {
    layout,
    metricCatalog,
  }: Readonly<{ layout: LayoutName; metricCatalog: Readonly<MetricCatalog> }>,
): { state: QueryState } {
  const folded = parseFoldedStrips(search.fold);
  const selecting = toSelecting(search.select, layout, metricCatalog);

  return {
    state: {
      display: [],
      layout,
      ...(folded.length === 0 ? {} : { folded }),
      ...(selecting === undefined ? {} : { selecting }),
      ...(search.sort === undefined
        ? {}
        : { sorting: { levels: search.sort } }),
    },
  };
}

/**
 * The link showing these columns: metrics stay, a hidden column's sort goes, and the first page returns.
 */
export function toColumnsSearch(
  previous: Readonly<CalendarSearch>,
  columns: readonly string[],
  fields: readonly EventGroupField[],
): CalendarSearch {
  const isDefault = columns.length === 0 || isSame(columns, DEFAULT_COLUMN_IDS);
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

/** The link of a state over the previous one; a new sort or column returns to the first page. */
export function toQueryString(
  { state }: Readonly<{ state: QueryState }>,
  {
    fields,
    layout,
    metricCatalog,
    previous,
  }: Readonly<{
    fields: readonly EventGroupField[];
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
    previous: CalendarSearch;
  }>,
): CalendarSearch {
  const sort = toSortSearch(state.sorting?.levels);
  const isSortChanged =
    JSON.stringify(sort) !== JSON.stringify(toSortSearch(previous.sort));
  const search: CalendarSearch = {
    ...previous,
    fold: toFoldSearch(parseFoldedStrips(state.folded?.join(","))),
    page: isSortChanged ? undefined : previous.page,
    sort,
  };
  return toSelectSearch(search, state.selecting, {
    fields,
    layout,
    metricCatalog,
  });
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

/** Whether the levels are the default sort and nothing else. */
function isDefaultSort(levels: readonly SortLevelInput[]): boolean {
  return JSON.stringify(levels) === JSON.stringify(defaultSort());
}

/** Whether two lists hold the same names in the same places. */
function isSame(left: readonly string[], right: readonly string[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/**
 * The link's columns after the strip's change: its two lists reorder within fields and tags, others keeping their places.
 */
function mergeColumns(
  previous: readonly string[],
  next: readonly string[],
): string[] {
  const added = next.filter((name) => !previous.includes(name));
  const removed = previous.filter((name) => !next.includes(name));
  const [only] = added;
  // One name for another is a replacement, which keeps its place.
  const places =
    only !== undefined && added.length === 1 && removed.length === 1
      ? previous.map((name) => (name === removed[0] ? only : name))
      : [...previous.filter((name) => next.includes(name)), ...added];
  const fields = next.filter((name) => COLUMN_NAMES.has(name));
  const tags = next.filter((name) => !COLUMN_NAMES.has(name));

  return places.map(
    (name) => (COLUMN_NAMES.has(name) ? fields : tags).shift() ?? name,
  );
}

/**
 * The link's selection with these metrics, none for the layout's defaults, its columns kept.
 */
function toMetricsSelect(
  previous: readonly string[] | undefined,
  selected: readonly string[],
  defaults: readonly string[],
): string[] | undefined {
  const select = [...(readSelectedColumns(previous) ?? [])];
  const metrics = isSame(selected, defaults) ? [] : selected;

  for (const slug of metrics) {
    select.push(slug === "duration" ? TOTAL_DURATION_NAME : slug);
  }

  return select.length === 0 ? undefined : select;
}

/** What the link selects on a layout, split by kind; none where nothing is chosen. */
function toSelecting(
  select: readonly string[] | undefined,
  layout: LayoutName,
  metricCatalog: Readonly<MetricCatalog>,
): QueryState["selecting"] {
  if (isMetricLayout(layout)) {
    const linked = readSelectedMetrics(select);

    return {
      fields: [],
      metrics: resolveMetrics(metricCatalog, layout, linked),
      tags: [],
    };
  }

  if (layout !== "table") return undefined;

  const names = readSelectedColumns(select) ?? DEFAULT_COLUMN_IDS;

  return {
    fields: names.filter((name) => COLUMN_NAMES.has(name)),
    tags: names.filter((name) => !COLUMN_NAMES.has(name)),
  };
}

/** The link with the strips' selection; an untouched one keeps its spelling and order. */
function toSelectSearch(
  search: CalendarSearch,
  selecting: QueryState["selecting"],
  {
    fields,
    layout,
    metricCatalog,
  }: Readonly<{
    fields: readonly EventGroupField[];
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
  }>,
): CalendarSearch {
  const before = toSelecting(search.select, layout, metricCatalog);

  if (JSON.stringify(selecting) === JSON.stringify(before)) return search;

  if (isMetricLayout(layout)) {
    const select = toMetricsSelect(
      search.select,
      selecting?.metrics ?? [],
      defaultSelect(layout, metricCatalog),
    );

    return { ...search, select };
  }

  const columns = toStripColumns(search.select, selecting);

  return toColumnsSearch(search, columns, fields);
}

/** The link's sort: none for no level, or for the default alone. */
function toSortSearch(
  levels: readonly SortLevelInput[] | undefined,
): SortLevelInput[] | undefined {
  if (levels === undefined || levels.length === 0) return undefined;

  return isDefaultSort(levels) ? undefined : [...levels];
}

/** The columns after the strip picks the table's columns and tags. */
function toStripColumns(
  previous: readonly string[] | undefined,
  selecting: QueryState["selecting"],
): string[] {
  return mergeColumns(readSelectedColumns(previous) ?? DEFAULT_COLUMN_IDS, [
    ...(selecting?.fields ?? []),
    ...(selecting?.tags ?? []),
  ]);
}
