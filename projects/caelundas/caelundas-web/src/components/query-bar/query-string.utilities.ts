import { TOTAL_DURATION_NAME } from "../calendar-frame/events-api.constants";
import { snapDates } from "../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { resolveMetrics } from "../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_PAGE_SIZE } from "../layouts/components/layout-sections/calendar-reads.constants";
import { DEFAULT_COLUMN_IDS } from "../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";

import { toColumnsSearch } from "./components/select-strip/select-strip.utilities";
import {
  findViewSlug,
  listAttributeKeys,
  listKnownViews,
} from "./hooks/use-calendar-query/use-calendar-query.utilities";
import { isComparable } from "./hooks/use-group-query/event-group-layouts.utilities";
import { PERIODS_BY_SLUG } from "./hooks/use-group-query/event-groups.constants";
import {
  readDates,
  readLinkDays,
  readRules,
  toDateRule,
  toFirstPage,
} from "./hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { isMetricLayout } from "./hooks/use-layout-parameters/layout-names.utilities";
import {
  ALL_DAY_SLUGS,
  DISPLAY_SLUGS,
  FOLDABLE_STRIPS,
  NAMING_OPERATORS,
  OFFERED_DISPLAYS,
} from "./query-string.constants";

import type { SortLevelInput } from "../../graphql/generated/operations";
import type { LevelsGrouping } from "../calendar-frame/events-api.types";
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

/** The grouping a link naming none stands for: each default field, a level of its own. */
export function defaultGroup(
  fields: readonly EventGroupField[],
): LevelsGrouping {
  const levels: string[] = [];

  // A loop rather than filter callbacks keeps the call stacks shallow.
  for (const { id, isDefault, menus } of fields) {
    if (isDefault === true && menus.isGroupable) levels.push(id);
  }

  return { levels };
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

/** Whether a grouping is the default's levels, with every heading. */
export function isDefaultGroup(
  { filters = [], levels }: LevelsGrouping,
  standard: LevelsGrouping,
): boolean {
  return filters.length === 0 && isSame(levels, standard.levels);
}

/** The "or" names narrowing nothing: two fields, or a rule naming nothing the events have. */
export function listWideAlternatives(
  filter: readonly QueryFilterRule[] = [],
): ReadonlySet<string> {
  const fields = new Map<string, string>();
  const wide = new Set<string>();

  for (const { either, field, negated, operator } of filter) {
    if (either === undefined) continue;

    const held = fields.get(either) ?? field;
    fields.set(either, held);

    if (held !== field || negated === true || !NAMING_OPERATORS.has(operator)) {
      wide.add(either);
    }
  }

  return wide;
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

/** The values a filter names, and those it rules out; a comparison names none. */
export function readFilterHints(
  filter: readonly QueryFilterRule[] = [],
  wide: ReadonlySet<string>,
): { excluded: string[]; included: string[] } {
  const excluded: string[] = [];
  const included: string[] = [];

  for (const { either, negated, operator, values } of filter) {
    if (either !== undefined && wide.has(either)) continue;

    if (negated === true) {
      if (operator === "IS") excluded.push(...values);
    } else if (NAMING_OPERATORS.has(operator)) {
      included.push(...values);
    }
  }

  return { excluded, included };
}

/** The link's columns and attributes, in order; none for the defaults. */
export function readSelectedColumns(
  selecting: CalendarSearch["selecting"],
): readonly string[] | undefined {
  return selecting?.attributes.length ? selecting.attributes : undefined;
}

/** The link's metrics by slug, in order; none for the defaults. */
export function readSelectedMetrics(
  selecting: CalendarSearch["selecting"],
): readonly string[] | undefined {
  // The API reads `duration` as the column, so the link names the metric in full.
  return selecting?.metrics?.map((name) =>
    name === TOTAL_DURATION_NAME ? "duration" : name,
  );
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
): QueryState {
  const rules = readRules(search.filtering?.rules);
  const selecting = toSelecting(search.selecting, layout, metricCatalog);
  const { folded, grouping, sorting } = search;
  const view = findViewSlug({
    filtering: { rules },
    grouping,
    sorting,
    views: listKnownViews(listAttributeKeys(fields)),
  });

  return {
    display: toShownDisplay(search, layout),
    layout,
    ...(folded === undefined ? {} : { folded }),
    ...(rules.length === 0 ? {} : { filtering: { rules } }),
    ...(selecting === undefined
      ? {}
      : { selecting: { attributes: selecting } }),
    ...(grouping === undefined ? {} : { grouping }),
    ...(sorting === undefined ? {} : { sorting }),
    ...(view === undefined ? {} : { viewing: { view } }),
  };
}

/** The link of a state over the previous one; a new grouping, sort or column returns to the first page. */
export function toQueryString(
  state: Readonly<QueryState>,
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
  const sorting = toSortSearch(state.sorting?.levels);
  const grouping = toGroupSearch(state.grouping, fields);
  const filtering = toStripFilter(previous, state.filtering?.rules, {
    dates,
    layout,
  });
  const search: CalendarSearch = {
    ...previous,
    display: toDisplaySearch(previous, state.display, layout),
    filtering,
    folded: toFold(state.folded),
    grouping,
    // Only a layout the link names draws date groups.
    ...(previous.layout === undefined && hasDateGroup(grouping)
      ? { layout }
      : {}),
    pagination: toKeptPage(previous, { filtering, grouping, sorting }),
    sorting,
  };

  return toSelectSearch(search, state.selecting?.attributes, {
    layout,
    metricCatalog,
  });
}

// 🔏 Private Functions

/** Whether any level groups by a date. */
function hasDateGroup(grouping: LevelsGrouping | undefined): boolean {
  return (
    grouping?.levels.some((slug) => PERIODS_BY_SLUG.get(slug) !== undefined) ===
    true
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
): CalendarSearch["folded"] {
  const strips = FOLDABLE_STRIPS.filter((strip) => folded?.includes(strip));

  return strips.length === 0 ? undefined : strips;
}

/** The link's grouping: none for no level, or for the default. */
function toGroupSearch(
  grouping: QueryState["grouping"],
  fields: readonly EventGroupField[],
): LevelsGrouping | undefined {
  const { filters = [], levels = [] } = grouping ?? {};

  if (levels.length === 0) return undefined;

  const next = {
    ...(filters.length === 0 ? {} : { filters }),
    levels,
  };

  return isDefaultGroup(next, defaultGroup(fields)) ? undefined : next;
}

/** The link's page, kept while its rules, grouping and sort are. */
function toKeptPage(
  previous: CalendarSearch,
  next: Pick<CalendarSearch, "filtering" | "grouping" | "sorting">,
): CalendarSearch["pagination"] {
  const isChanged =
    next.filtering !== previous.filtering ||
    JSON.stringify(next.sorting) !==
      JSON.stringify(toSortSearch(previous.sorting?.levels)) ||
    JSON.stringify(next.grouping) !== JSON.stringify(previous.grouping);

  return isChanged ? toFirstPage(previous.pagination) : previous.pagination;
}

/**
 * The link's selection with these metrics, none for the layout's defaults, its columns kept.
 */
function toMetricsSelect(
  previous: CalendarSearch["selecting"],
  selected: readonly string[],
  defaults: readonly string[],
): CalendarSearch["selecting"] {
  const attributes = readSelectedColumns(previous) ?? [];
  const metrics = isSame(selected, defaults)
    ? []
    : selected.map((slug) =>
        slug === "duration" ? TOTAL_DURATION_NAME : slug,
      );

  if (metrics.length > 0) return { attributes, metrics };

  return attributes.length === 0 ? undefined : { attributes };
}

/** What the link selects on a layout, in order; none on the calendars. */
function toSelecting(
  selecting: CalendarSearch["selecting"],
  layout: LayoutName,
  metricCatalog: Readonly<MetricCatalog>,
): readonly string[] | undefined {
  if (isMetricLayout(layout)) {
    const linked = readSelectedMetrics(selecting);

    return resolveMetrics(metricCatalog, layout, linked);
  }

  if (layout !== "table") return undefined;

  return readSelectedColumns(selecting) ?? DEFAULT_COLUMN_IDS;
}

/** The link with the strips' selection; an untouched one keeps its spelling and order. */
function toSelectSearch(
  search: CalendarSearch,
  selected: readonly string[] | undefined,
  {
    layout,
    metricCatalog,
  }: Readonly<{
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
  }>,
): CalendarSearch {
  const before = toSelecting(search.selecting, layout, metricCatalog);

  if (JSON.stringify(selected) === JSON.stringify(before)) return search;

  if (isMetricLayout(layout)) {
    const selecting = toMetricsSelect(
      search.selecting,
      selected ?? [],
      defaultSelect(layout, metricCatalog),
    );

    return { ...search, selecting };
  }

  return toColumnsSearch(search, selected ?? [], metricCatalog);
}

/** What the link ticks of what the layout offers; grouped by dates, nothing compares. */
function toShownDisplay(
  search: Readonly<CalendarSearch>,
  layout: LayoutName,
): DisplaySlug[] {
  const offered = OFFERED_DISPLAYS[layout];
  const comparable = isComparable(search.grouping?.levels ?? []);

  return (search.display ?? defaultDisplay()).filter(
    (slug) => offered.includes(slug) && (slug !== "compare" || comparable),
  );
}

/** The link's sort: none for no level, or for the default alone. */
function toSortSearch(
  levels: readonly SortLevelInput[] | undefined,
): CalendarSearch["sorting"] {
  if (levels === undefined || levels.length === 0) return undefined;

  return isDefaultSort(levels) ? undefined : { levels };
}

/** The link's filter after a change, its days kept unless given new ones. */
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
): CalendarSearch["filtering"] {
  const link = previous.filtering?.rules;
  const held = readLinkDays(link);
  const before = readDates(link);
  const drawn = readRules(link);
  let next = held;

  if (dates === null) next = undefined;
  // Days drawn as the link's are no edit, so a word stays and a hand-made range is not snapped.
  else if (dates !== undefined) {
    const snapped = snapDates(layout, dates);
    // Snapped against snapped, as a month's grid is wider than the days a word names.
    const drawnDays = before && snapDates(layout, before);

    if (String(snapped) !== String(drawnDays)) next = snapped;
  }

  if (JSON.stringify([next, rules]) === JSON.stringify([held, drawn])) {
    return previous.filtering;
  }

  return { rules: toWrittenRules(rules, next) };
}

/** The rules as the link writes them, `negated: false` omitted, then the days' rule. */
function toWrittenRules(
  rules: readonly QueryFilterRule[],
  days: ReturnType<typeof readLinkDays>,
): QueryFilterRule[] {
  const written: QueryFilterRule[] = [];

  for (const { negated, ...rule } of rules) {
    written.push(negated === true ? { ...rule, negated } : rule);
  }

  if (days !== undefined) written.push(toDateRule(days));

  return written;
}
