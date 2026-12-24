import { TOTAL_DURATION_NAME } from "../calendar-frame/events-api.constants";
import { snapDates } from "../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DEFAULT_PAGE_SIZE } from "../layouts/components/layout-sections/calendar-reads.constants";
import { resolveMetrics } from "../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_COLUMN_IDS } from "../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";

import {
  readDates,
  readRules,
  toDateRule,
} from "./components/date-facet/date-facet.utilities";
import {
  findViewSlug,
  listKnownViews,
  listTagKeys,
  toGroupLists,
  toLinkRules,
  toQueryRules,
} from "./hooks/use-calendar-query/use-calendar-query.utilities";
import {
  findDerivedGroup,
  isComparable,
} from "./hooks/use-group-query/event-group-layouts.utilities";
import {
  defaultGroup,
  isDefaultGroup,
} from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { isMetricLayout } from "./hooks/use-layout-parameters/layout-names.utilities";
import {
  ALL_DAY_SLUGS,
  DISPLAY_SLUGS,
  FOLDABLE_STRIPS,
  METRIC_SORT_PATTERN,
  OFFERED_DISPLAYS,
  SORT_KEYS,
  SORT_OPTIONS,
} from "./query-string.constants";

import type { SortLevelInput } from "../../graphql/generated/operations";
import type { EventGrouping } from "../calendar-frame/events-api.types";
import type { CalendarSymbols } from "../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { MetricCatalog } from "../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "./hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "./hooks/use-layout-parameters/use-layout-parameters.types";
import type {
  QueryFilterRule,
  QueryFoldableStrip,
  QueryState,
} from "@codebase/presentation";

// 🌎 Public Functions

/** The display a link naming none stands for. */
export function defaultDisplay(): DisplaySlug[] {
  return ["colors"];
}

/** The table's page and size a link naming neither stands for. */
export function defaultPage(): { page: number; size: number } {
  return { page: 1, size: DEFAULT_PAGE_SIZE };
}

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

/** How the link says the page looks. */
export function readDisplay(
  display: readonly DisplaySlug[] = defaultDisplay(),
): {
  allDayMode: AllDayMode | undefined;
  colors: boolean;
  compare: boolean;
  symbols: CalendarSymbols;
} {
  const contracted = display.includes("all-day-contracted");

  return {
    allDayMode: contracted
      ? "contracted"
      : display.includes("all-day-expanded")
        ? "expanded"
        : undefined,
    colors: display.includes("colors"),
    compare: display.includes("compare"),
    symbols: display.includes("emojis") ? "emojis" : "glyphs",
  };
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

/** The link's `display` with the all-day row in a state; the groups' one is none. */
export function toAllDayDisplay(
  display: readonly DisplaySlug[] = defaultDisplay(),
  mode: AllDayMode,
): DisplaySlug[] | undefined {
  const next = display.filter((slug) => !ALL_DAY_SLUGS.has(slug));

  if (mode !== "grouped") next.push(`all-day-${mode}`);

  return toDisplayValue(next);
}

/** The shared strips' state of a link. */
export function toCalendarQuery(
  search: Readonly<CalendarSearch>,
  {
    fields,
    layout,
    metricCatalog,
  }: Readonly<{
    fields: readonly EventGroupField[];
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
  }>,
): { state: QueryState } {
  const rules = toQueryRules(readRules(search.filter));
  const selecting = toSelecting(search.select, layout, metricCatalog);
  const levels = search.group ?? [];
  const view = findViewSlug({
    group: levels,
    rules,
    sort: search.sort,
    views: listKnownViews(listTagKeys(fields)),
  });

  return {
    state: {
      display: toShownDisplay(search, layout),
      layout,
      ...(search.fold === undefined ? {} : { folded: search.fold }),
      ...(rules.length === 0 ? {} : { filtering: { rules } }),
      ...(selecting === undefined
        ? {}
        : { selecting: { attributes: selecting } }),
      ...(levels.length === 0
        ? {}
        : { grouping: { lists: toGroupLists(levels, fields) } }),
      ...(search.sort === undefined
        ? {}
        : { sorting: { levels: search.sort } }),
      ...(view === undefined ? {} : { viewing: { view } }),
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

/** A group level's references as the link's bare keys, each once. */
export function toLinkLevel(level: readonly string[]): string[] {
  const keys = new Set<string>();

  // A `root/key` reference names its key after the slash; a bare one is whole.
  for (const entry of level) keys.add(entry.slice(entry.indexOf("/") + 1));

  return [...keys];
}

/** The link of a state over the previous one; a new grouping, sort or column returns to the first page. */
export function toQueryString(
  { state }: Readonly<{ state: QueryState }>,
  {
    dates,
    fields,
    layout,
    metricCatalog,
    previous,
  }: Readonly<{
    /** New days for the filter, `null` for none; absent keeps the link's. */
    dates?: null | readonly [string, string] | undefined;
    fields: readonly EventGroupField[];
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
    previous: CalendarSearch;
  }>,
): CalendarSearch {
  const sort = toSortSearch(state.sorting?.levels);
  const group = toGroupSearch(state.grouping?.lists, fields);
  const filter = toStripFilter(previous, state.filtering?.rules, {
    dates,
    layout,
  });
  const search: CalendarSearch = {
    ...previous,
    display: toDisplaySearch(previous, state.display, layout),
    filter,
    fold: toFold(state.folded),
    group,
    // Only a layout the link names draws date groups.
    ...(previous.layout === undefined && hasDateGroup(group) ? { layout } : {}),
    page: toKeptPage(previous, { filter, group, sort }),
    sort,
  };

  return toSelectSearch(search, state.selecting?.attributes, {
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

/** Whether any level groups by a date. */
function hasDateGroup(group: EventGrouping | undefined): boolean {
  return (
    group?.some((level) =>
      level.some((slug) => findDerivedGroup(slug) !== undefined),
    ) === true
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

/** The link's `display` after the strip's change; what the layout hides stays. */
function toDisplaySearch(
  previous: Readonly<CalendarSearch>,
  display: readonly string[],
  layout: LayoutName,
): DisplaySlug[] | undefined {
  const shown = toShownDisplay(previous, layout);

  if (isSame(display, shown)) return previous.display;

  const shownNames: readonly string[] = shown;
  // A newly ticked all-day state clears the other.
  const isAllDayTicked = display.some(
    (slug) => ALL_DAY_SLUGS.has(slug) && !shownNames.includes(slug),
  );
  const next: DisplaySlug[] = (previous.display ?? defaultDisplay()).filter(
    (slug) =>
      !shown.includes(slug) && !(isAllDayTicked && ALL_DAY_SLUGS.has(slug)),
  );

  // A loop rather than a callback keeps the call stacks shallow.
  for (const name of display) {
    const slug = DISPLAY_SLUGS.find((known) => known === name);

    if (slug === undefined) continue;

    const isReplaced =
      isAllDayTicked && ALL_DAY_SLUGS.has(slug) && shown.includes(slug);

    if (!isReplaced) next.push(slug);
  }

  return toDisplayValue(next);
}

/** A `display` as the link writes it: none for the default. */
function toDisplayValue(display: DisplaySlug[]): DisplaySlug[] | undefined {
  return isSame(display, defaultDisplay()) ? undefined : display;
}

/** The folded strips as the link lists them, in the strips' order; none for none. */
function toFold(
  folded: readonly QueryFoldableStrip[] | undefined,
): CalendarSearch["fold"] {
  const strips = FOLDABLE_STRIPS.filter((strip) => folded?.includes(strip));

  return strips.length === 0 ? undefined : strips;
}

/** The link's grouping: none for no level, or for the default. */
function toGroupSearch(
  lists: readonly (readonly string[])[] | undefined,
  fields: readonly EventGroupField[],
): EventGrouping | undefined {
  if (lists === undefined || lists.length === 0) return undefined;

  const levels = lists.map((level) => toLinkLevel(level));

  return isDefaultGroup(levels, defaultGroup(fields)) ? undefined : levels;
}

/** The link's page, kept while its rules, grouping and sort are. */
function toKeptPage(
  previous: CalendarSearch,
  next: Pick<CalendarSearch, "filter" | "group" | "sort">,
): CalendarSearch["page"] {
  const isChanged =
    next.filter !== previous.filter ||
    JSON.stringify(next.sort) !== JSON.stringify(toSortSearch(previous.sort)) ||
    JSON.stringify(next.group) !== JSON.stringify(previous.group);

  return isChanged ? undefined : previous.page;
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

/** What the link selects on a layout, in order; none on the calendars. */
function toSelecting(
  select: readonly string[] | undefined,
  layout: LayoutName,
  metricCatalog: Readonly<MetricCatalog>,
): readonly string[] | undefined {
  if (isMetricLayout(layout)) {
    const linked = readSelectedMetrics(select);

    return resolveMetrics(metricCatalog, layout, linked);
  }

  if (layout !== "table") return undefined;

  return readSelectedColumns(select) ?? DEFAULT_COLUMN_IDS;
}

/** The link with the strips' selection; an untouched one keeps its spelling and order. */
function toSelectSearch(
  search: CalendarSearch,
  selecting: readonly string[] | undefined,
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
      selecting ?? [],
      defaultSelect(layout, metricCatalog),
    );

    return { ...search, select };
  }

  return toColumnsSearch(search, selecting ?? [], fields);
}

/** What the link ticks of what the layout offers; grouped by dates, nothing compares. */
function toShownDisplay(
  search: Readonly<CalendarSearch>,
  layout: LayoutName,
): DisplaySlug[] {
  const offered = OFFERED_DISPLAYS[layout];
  const comparable = isComparable(search.group ?? []);

  return (search.display ?? defaultDisplay()).filter(
    (slug) => offered.includes(slug) && (slug !== "compare" || comparable),
  );
}

/** The link's sort: none for no level, or for the default alone. */
function toSortSearch(
  levels: readonly SortLevelInput[] | undefined,
): SortLevelInput[] | undefined {
  if (levels === undefined || levels.length === 0) return undefined;

  return isDefaultSort(levels) ? undefined : [...levels];
}

/** The link's filter after a change, its days kept unless given new ones, which the layout snaps. */
function toStripFilter(
  previous: Readonly<CalendarSearch>,
  rules: readonly QueryFilterRule[] = [],
  {
    dates,
    layout,
  }: Readonly<{
    dates: null | readonly [string, string] | undefined;
    layout: LayoutName;
  }>,
): CalendarSearch["filter"] {
  const before = readDates(previous.filter);
  let next = before;

  if (dates === null) next = undefined;
  else if (dates !== undefined && dates.join(",") !== before?.join(",")) {
    next = snapDates(layout, dates);
  }

  const drawn = toQueryRules(readRules(previous.filter));
  const isSame =
    next?.join(",") === before?.join(",") &&
    JSON.stringify(rules) === JSON.stringify(drawn);

  if (isSame) return previous.filter;

  const written = toLinkRules(rules);

  if (next !== undefined) written.push(toDateRule(next));

  return written;
}
