import { useCallback } from "react";

import {
  expandGrouping,
  readDates,
  readRules,
  toStatedRules,
  useDateRules,
  useQueryCatalog,
  useShownView,
  useStatedQuery,
} from "@codebase/presentation";

import { TOTAL_DURATION_NAME } from "../../../../../calendar-frame/events-api.constants";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import {
  isMetricName,
  resolveMetrics,
} from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { DEFAULT_COLUMN_IDS } from "../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { DEFAULT_SORT, ROOT_PREFIX } from "../../../../query-string.constants";
import {
  defaultGroup,
  readSelectedColumns,
  readSelectedMetrics,
} from "../../../../query-string.utilities";
import { PERIODS_BY_SLUG } from "../../../use-group-query/event-groups.constants";
import { useDisplayLink } from "../../../use-layout-parameters/hooks/use-displaying/hooks/use-display-link/use-display-link";
import { isMetricLayout } from "../../../use-layout-parameters/layout-names.utilities";
import { listKnownViews } from "../../use-calendar-query.utilities";
import { toLayoutAttributes } from "../use-calendar-catalog/calendar-attributes.utilities";

import type { LevelsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { UseCalendarDaysResult } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.types";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type { UseQueryLinkResult } from "./use-query-link.types";
import type {
  LinkDays,
  QueryFilterRule,
  QueryState,
  UseDateRulesResult,
  UseStatedQueryResult,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Turns the link into the shared strips' state, and a state or the table's columns back into the link.
 */
export function useQueryLink(): UseQueryLinkResult {
  // 🪝 Hooks
  const { toFirstPage, toStatedLevels } = useQueryCatalog();
  const { dropHiddenSorts, toNamedParts, toStatedQuery, toStatedSelecting } =
    useStatedQuery();
  const { findMatchingView } = useShownView();
  const { readLinkDays, toDatedRules } = useDateRules();
  const { snapDates } = useCalendarDays();
  const { toDisplaySearch, toShownDisplay } = useDisplayLink();

  // 🏗 Setup
  const toCalendarQuery = useCallback<UseQueryLinkResult["toCalendarQuery"]>(
    (search, { attributes, fields, layout, metricCatalog }) => {
      const { filtering, grouping, sorting } = search;
      const selecting = toSelecting(
        search.selecting,
        layout,
        resolveMetrics(
          metricCatalog,
          layout,
          readSelectedMetrics(search.selecting),
        ),
      );
      const expanded = expandGrouping(
        toLayoutAttributes(attributes, { layout }),
        grouping,
      );

      const query = toNamedParts({
        display: toShownDisplay(search, layout, expanded),
        filtering: { rules: readRules(filtering?.rules) },
        grouping,
        layout,
        selecting,
        sorting,
      });
      const view = findMatchingView(
        listKnownViews(fields).map(({ id, search: named }) => ({
          query: toNamedParts(named),
          slug: id,
        })),
        // A sort of no levels is none.
        { ...query, sorting: toStatedLevels(sorting?.levels) },
      );

      return view === undefined ? query : { ...query, viewing: { view } };
    },
    [findMatchingView, toNamedParts, toShownDisplay, toStatedLevels],
  );
  // Metrics stay, a hidden column's sort goes, and the first page returns.
  const toColumnsSearch = useCallback<UseQueryLinkResult["toColumnsSearch"]>(
    (previous, columns, catalog) => {
      const metrics = previous.selecting?.metrics;
      const sort = dropHiddenSorts(
        previous.sorting?.levels,
        columns.length === 0 ? DEFAULT_COLUMN_IDS : columns,
        (field) => isKeptSort(field, catalog),
      );

      return {
        ...previous,
        pagination: toFirstPage(previous.pagination, DEFAULT_PAGE_SIZE),
        selecting: toStatedSelecting(columns, metrics, DEFAULT_COLUMN_IDS),
        sorting: toStatedLevels(sort),
      };
    },
    [dropHiddenSorts, toFirstPage, toStatedLevels, toStatedSelecting],
  );
  // A new grouping, sort or column returns to the first page.
  const toQueryString = useCallback<UseQueryLinkResult["toQueryString"]>(
    (state, { attributes, dates, fields, layout, metricCatalog, previous }) => {
      const link = previous.filtering?.rules;
      const filtering = toStripFilter(previous, state.filtering?.rules, {
        before: readDates(link),
        dates,
        held: readLinkDays(link),
        layout,
        snapDates,
        toDatedRules,
      });
      const search = toStatedSearch(
        {
          ...previous,
          display: toDisplaySearch(previous, state.display, {
            attributes,
            layout,
          }),
        },
        state,
        { fields, filtering, layout, previous, toStatedQuery },
      );
      const defaults = resolveMetrics(metricCatalog, layout);
      const measured = resolveMetrics(
        metricCatalog,
        layout,
        readSelectedMetrics(previous.selecting),
      );

      return toSelectSearch(search, state.selecting, {
        before: toSelecting(previous.selecting, layout, measured),
        defaults,
        layout,
        metricCatalog,
        toColumnsSearch,
      });
    },
    [
      readLinkDays,
      snapDates,
      toColumnsSearch,
      toDatedRules,
      toDisplaySearch,
      toStatedQuery,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCalendarQuery, toColumnsSearch, toQueryString };
}

// 🔏 Private Functions

/** Whether a grouping holds a date group. */
function hasDateGroup(grouping: LevelsGrouping | undefined): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of grouping?.levels ?? []) {
    if (PERIODS_BY_SLUG.get(slug) !== undefined) return true;
  }

  return false;
}

/** Whether a sort needs no column: a root's sorts by whatever of its attributes the table shows. */
function isKeptSort(field: string, catalog: Readonly<MetricCatalog>): boolean {
  // `duration`, also a column, is read as the column.
  return (
    field === "count" ||
    field === "group" ||
    field.startsWith(ROOT_PREFIX) ||
    isMetricName(catalog, field)
  );
}

/**
 * The link's selection with these metrics, none for the layout's defaults, its columns kept.
 */
function toMetricsSelect(
  attributes: readonly string[],
  selected: readonly string[],
  defaults: readonly string[],
): CalendarSearch["selecting"] {
  const metrics: string[] = [];

  if (JSON.stringify(selected) !== JSON.stringify(defaults)) {
    // A loop rather than a callback keeps the call stacks shallow.
    for (const slug of selected) {
      metrics.push(slug === "duration" ? TOTAL_DURATION_NAME : slug);
    }
  }

  if (metrics.length > 0) return { attributes: [...attributes], metrics };

  return attributes.length === 0 ? undefined : { attributes: [...attributes] };
}

/** What the link selects on a layout, in order: a metric layout's measured metrics, the table's columns; nothing on the calendars. */
function toSelecting(
  selecting: CalendarSearch["selecting"],
  layout: LayoutName,
  measured: readonly string[],
): QueryState["selecting"] {
  if (isMetricLayout(layout)) return { attributes: [], metrics: [...measured] };

  if (layout !== "table") return undefined;

  return {
    attributes: [...(readSelectedColumns(selecting) ?? DEFAULT_COLUMN_IDS)],
  };
}

/** The link with the strips' selection; an untouched one keeps its spelling and order. */
function toSelectSearch(
  search: CalendarSearch,
  selected: QueryState["selecting"],
  {
    before,
    defaults,
    layout,
    metricCatalog,
    toColumnsSearch,
  }: Readonly<{
    before: QueryState["selecting"];
    /** The layout's own metrics, which only a metric layout selects. */
    defaults: readonly string[];
    layout: LayoutName;
    metricCatalog: Readonly<MetricCatalog>;
    toColumnsSearch: UseQueryLinkResult["toColumnsSearch"];
  }>,
): CalendarSearch {
  if (JSON.stringify(selected) === JSON.stringify(before)) return search;

  if (isMetricLayout(layout)) {
    const selecting = toMetricsSelect(
      readSelectedColumns(search.selecting) ?? [],
      selected?.metrics ?? [],
      defaults,
    );

    return { ...search, selecting };
  }

  return toColumnsSearch(search, selected?.attributes ?? [], metricCatalog);
}

/** The link with the strips' grouping and sort, its page kept while they and the rules are. */
function toStatedSearch(
  search: CalendarSearch,
  state: Readonly<Pick<QueryState, "grouping" | "sorting">>,
  {
    fields,
    filtering,
    layout,
    previous,
    toStatedQuery,
  }: Readonly<{
    fields: readonly EventGroupField[];
    filtering: CalendarSearch["filtering"];
    layout: LayoutName;
    previous: CalendarSearch;
    toStatedQuery: UseStatedQueryResult["toStatedQuery"];
  }>,
): CalendarSearch {
  const { grouping, pagination, sorting } = toStatedQuery(
    previous,
    { filtering, grouping: state.grouping, sorting: state.sorting },
    {
      grouping: defaultGroup(fields).levels,
      pageSize: DEFAULT_PAGE_SIZE,
      sorting: DEFAULT_SORT,
    },
  );

  return {
    ...search,
    filtering,
    grouping,
    // Only a layout the link names draws date groups.
    ...(previous.layout === undefined && hasDateGroup(grouping)
      ? { layout }
      : {}),
    pagination,
    sorting,
  };
}

/** The link's filter after a change, its days kept unless given new ones. */
function toStripFilter(
  previous: Readonly<CalendarSearch>,
  rules: readonly QueryFilterRule[] = [],
  {
    before,
    dates,
    held,
    layout,
    snapDates,
    toDatedRules,
  }: Readonly<{
    /** The link's days, a word resolved. */
    before: readonly [string, string] | undefined;
    dates: null | readonly [string, string] | undefined;
    /** The link's days as written. */
    held: LinkDays | undefined;
    layout: LayoutName;
    snapDates: UseCalendarDaysResult["snapDates"];
    toDatedRules: UseDateRulesResult["toDatedRules"];
  }>,
): CalendarSearch["filtering"] {
  const drawn = readRules(previous.filtering?.rules);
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

  return { rules: toDatedRules(toStatedRules(rules), next) };
}
