import {
  createFileRoute,
  type ErrorComponentProps,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import {
  type ReactNode,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

import { loadedKeys } from "../components/layout-empty/hooks/use-grouped-emptiness/calendar-loader.constants";
import { loadCalendar } from "../components/layout-empty/hooks/use-grouped-emptiness/calendar-loader.utilities";
import { useGroupedEmptiness } from "../components/layout-empty/hooks/use-grouped-emptiness/use-grouped-emptiness";
import { LayoutEmpty } from "../components/layout-empty/layout-empty";
import { LayoutError } from "../components/layout-error/layout-error";
import { useEventPages } from "../components/layout-groups-provider/hooks/use-event-pages/use-event-pages";
import { useOpenQuery } from "../components/layout-groups-provider/hooks/use-open-query/use-open-query";
import { LayoutGroupsProvider } from "../components/layout-groups-provider/layout-groups-provider";
import { useWidthReload } from "../components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload";
import { useIndexParts } from "../components/layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { LayoutsSkeleton } from "../components/layouts-skeleton/layouts-skeleton";
import {
  CalendarSymbolsContext,
  DEFAULT_CALENDAR_SYMBOLS,
} from "../components/layouts/components/event-glyphs/calendar-symbols.constants";
import { EventQueryContext } from "../components/layouts/components/event-menu/event-menu.constants";
import { parseAllDayMode } from "../components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities";
import { parseCalendarDate } from "../components/layouts/hooks/use-calendar-days/calendar-days.utilities";
import { Layouts } from "../components/layouts/layouts";
import { MetricCatalogProvider } from "../components/metric-catalog-provider/metric-catalog-provider";
import { EMPTY_EVENT_FILTER } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useFilterQuery } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query";
import { useGroupQuery } from "../components/query-bar/components/group-strip/hooks/use-group-query/use-group-query";
import {
  createEventGroupFields,
  getCalendarReloadKey,
  validateCalendarSearch,
} from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { LAYOUT_PERIODS } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { useLayoutParameters } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters";
import { useSelectQuery } from "../components/query-bar/components/select-strip/hooks/use-select-query/use-select-query";
import { useSortQuery } from "../components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query";
import { useUnofferedTags } from "../components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags";
import { QueryBar } from "../components/query-bar/query-bar";
import { TagIconsProvider } from "../components/tag-icons-provider/tag-icons-provider";

import type { CalendarData } from "../components/layout-empty/hooks/use-grouped-emptiness/calendar-loader.types";
import type { UseGroupedEmptinessResult } from "../components/layout-empty/hooks/use-grouped-emptiness/use-grouped-emptiness.types";
import type { PageData } from "../components/layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { UseEventPagesResult } from "../components/layout-groups-provider/hooks/use-event-pages/use-event-pages.types";
import type { FilterDateRange } from "../components/query-bar/components/filter-strip/filter-strip.types";
import type { EventFilterQuery } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { QuerySortLevel } from "../components/query-bar/components/sort-strip/sort-strip.types";
import type { ResolvedView } from "../components/query-bar/components/view-strip/view-strip.types";
import type { FacetFieldsFragment } from "../graphql/generated/operations";

// 🧭 Route

/**
 * The landing page.
 */
// The calendar reads only in the browser: the events come from the Caelundas API, and a slow first load shows a skeleton.
//
// Later loads reload in the background, so the page stays up; search is read from the location, not loader dependencies.
export const Route = createFileRoute("/")({
  component: IndexPage,
  errorComponent: IndexError,
  // The tab is named for the application, not for the project it is built in.
  head: () => ({ meta: [{ title: "Caelundas" }] }),
  pendingComponent: IndexPending,
  pendingMs: 200,
  // A change to the backdrop's keys alone skips even the reload.
  shouldReload: ({ location }) =>
    getCalendarReloadKey(location.search) !== loadedKeys.current,
  ssr: false,
  validateSearch: validateCalendarSearch,

  loader: async ({ location, preload }) => {
    if (!preload) {
      loadedKeys.current = getCalendarReloadKey(location.search);
    }

    return loadCalendar(validateCalendarSearch(location.search));
  },
});

// 🧩 Component

/**
 * Renders the calendar, with the query operations that read and write the link.
 */
// The day and layout follow the link at once; the events they show catch up when the reload behind them lands.
function IndexCalendar(
  properties: Readonly<{
    grouped: UseGroupedEmptinessResult;
    isWide: boolean;
    layout: LayoutName;
    layoutHandlers: UseLayoutParametersResult;
    loaded: UseEventPagesResult<CalendarData>;
    timeZone: string;
  }>,
): ReactNode {
  const { grouped, isWide, layout, layoutHandlers, loaded, timeZone } =
    properties;

  // 🪝 Hooks
  const filtering = useFilterQuery({ effectiveFilter: loaded.filter });
  const grouping = useGroupQuery(loaded.facets, {
    effectiveFilter: loaded.filter,
    layout,
  });
  const selecting = useSelectQuery(layout, loaded.facets);
  const sorting = useSortQuery();
  const opening = useOpenQuery();
  const search = layoutHandlers.params;
  const day = search["layout.date"];
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(
    () => createEventGroupFields(loaded.facets),
    [loaded.facets],
  );

  // 🏗 Setup
  const selected = selecting.isDefault ? undefined : selecting.value;
  const sort = sorting.isDefault ? undefined : sorting.value;

  // 💪 Handlers
  // The table's headers and the Charts layout still hand over no sorts as `undefined`.
  const handleSortChange = (
    next: readonly QuerySortLevel[] | undefined,
  ): void => {
    sorting.onChange(next ?? []);
  };
  const eventQuery = {
    fields,
    filter: loaded.filter ?? EMPTY_EVENT_FILTER,
    grouping: grouping.value,
    isDefaultGrouping: grouping.isDefault,
    layout,
    onFilterChange: filtering.onChange,
    onGroupingChange: grouping.onChange,
    onSortChange: handleSortChange,
    sort,
  };

  // 🎨 Markup
  return (
    <>
      <CalendarSymbolsContext
        value={search["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS}
      >
        <MetricCatalogProvider className="contents">
          <TagIconsProvider
            className="contents"
            facets={loaded.facets}
          >
            <LayoutGroupsProvider
              className="contents"
              onOpenChange={opening.onChange}
              open={opening.value}
            >
              <EventQueryContext value={eventQuery}>
                <Layouts
                  allDayMode={parseAllDayMode(search["layout.ad"])}
                  anchor={anchor}
                  className="min-h-0 flex-1"
                  colors={search["layout.colors"] !== false}
                  columns={layout === "table" ? selected : undefined}
                  compact={!isWide}
                  compare={search["layout.compare"] === true}
                  eventFilter={loaded.filter}
                  events={loaded.events}
                  facets={loaded.facets}
                  filters={(date) => (
                    <IndexQueryControls
                      date={date}
                      effectiveFilter={loaded.filter}
                      facets={loaded.facets}
                      layout={layout}
                      page={
                        loaded.page ??
                        (layout === "table" ? grouped.topPage : null)
                      }
                      views={loaded.views}
                    />
                  )}
                  firstPosition={loaded.firstPosition}
                  grouping={loaded.grouping}
                  lastDay={search["layout.end"]}
                  layout={layout}
                  metrics={layout === "table" ? undefined : selected}
                  onAllDayModeChange={layoutHandlers.handleAllDayModeChange}
                  onColumnsChange={selecting.onChange}
                  onDateChange={layoutHandlers.handleDateChange}
                  onDayOpen={layoutHandlers.handleDayOpen}
                  onPageChange={grouped.onTopPageChange}
                  onRangeChange={(range) => {
                    layoutHandlers.handleRangeChange(layout, range);
                  }}
                  onSortChange={handleSortChange}
                  pageQuery={loaded.pageQuery}
                  scale={search["layout.scale"]}
                  sort={sort}
                  timeZone={timeZone}
                />
              </EventQueryContext>
            </LayoutGroupsProvider>
          </TagIconsProvider>
        </MetricCatalogProvider>
      </CalendarSymbolsContext>
    </>
  );
}

/**
 * Renders the notice of why the window holds no events, with the ways out of it.
 */
function IndexEmptiness(
  properties: Readonly<{
    effectiveFilter: EventFilterQuery | undefined;
    emptiness: NonNullable<CalendarData["emptiness"]>;
    layout: LayoutName;
    onJump: (date: Date) => void;
  }>,
): ReactNode {
  const { effectiveFilter, emptiness, layout, onJump } = properties;
  const { onChange: handleFilterChange } = useFilterQuery({ effectiveFilter });

  return (
    <LayoutEmpty
      className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center px-4"
      emptiness={emptiness}
      onClearFilters={() => {
        handleFilterChange(EMPTY_EVENT_FILTER);
      }}
      onJump={onJump}
      period={LAYOUT_PERIODS[layout]}
    />
  );
}

/**
 * Renders a failed load, retrying by running the loader again.
 */
function IndexError(properties: Readonly<ErrorComponentProps>): ReactNode {
  const { error } = properties;
  // Typed by hand: this route is part of the tree the registered router type
  // is built from, so inferring it here would be circular.
  const router: { invalidate: () => Promise<void> } = useRouter();

  return (
    <LayoutError
      error={error}
      onRetry={() => {
        void router.invalidate();
      }}
    />
  );
}

/**
 * Renders a thin pulsing bar across the top while the pages after the first arrive.
 */
function IndexLoadingMore(
  properties: Readonly<{ isLoading: boolean }>,
): ReactNode {
  return properties.isLoading ? (
    <div
      className="bg-primary/60 pointer-events-none absolute inset-x-0 top-0 z-50 h-0.5 animate-pulse motion-reduce:animate-none"
      data-testid="calendar-loading-more"
      role="status"
    >
      <span className="sr-only">Loading more events</span>
    </div>
  ) : null;
}

/**
 * Renders the landing page's heading.
 */
// The calendar fills the viewport in the data's zone; the layout the link names wins, else a phone opens on the table, wider on month.
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const {
    getDefaultLayout,
    isWideViewport,
    readTimeZone,
    subscribeToViewport,
  } = useIndexParts();
  const loaded = useEventPages(Route.useLoaderData());
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isFetching = Route.useMatch({
    select: (match) => match.isFetching !== false,
  });
  const grouped = useGroupedEmptiness(loaded.groupsSettle, isFetching);
  const { columns, filter, group, sort } = Route.useSearch({
    select: (search) => ({
      columns: search["select.columns"],
      filter: search.filter,
      group: search.group,
      sort: search.sort,
    }),
  });
  const { dropUnofferedTags } = useUnofferedTags();
  const timeZone = readTimeZone(loaded.dataset);
  const layoutHandlers = useLayoutParameters(timeZone);
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  const navigate = useNavigate({ from: "/" });
  useWidthReload({
    isLayoutNamed: layoutHandlers.params.layout !== undefined,
    isWide,
  });

  // 🏗 Setup
  const layout = layoutHandlers.params.layout ?? getDefaultLayout(isWide);
  // What the link names that the menus leave out; the page drops it from the link.
  const unoffered = useMemo(
    () =>
      dropUnofferedTags(
        { filter, group, "select.columns": columns, sort },
        createEventGroupFields(loaded.facets),
      ),
    [columns, dropUnofferedTags, filter, group, loaded.facets, sort],
  );

  const emptiness = grouped.emptiness ?? loaded.emptiness;

  // 💪 Handlers

  // ♻️ Lifecycle
  // A link naming a tag a menu leaves out is rewritten without it, in place.
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({
        replace: true,
        search: (previous) => ({ ...previous, ...unoffered }),
      });
    }
  }, [navigate, unoffered]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section
      aria-busy={isFetching || loaded.isLoadingMore}
      className={`relative flex flex-col ${isWide ? "h-dvh" : "min-h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      <IndexLoadingMore isLoading={loaded.isLoadingMore} />
      <IndexCalendar
        grouped={grouped}
        isWide={isWide}
        layout={layout}
        layoutHandlers={layoutHandlers}
        loaded={loaded}
        timeZone={timeZone}
      />
      {emptiness === null || isFetching || loaded.isLoadingMore ? null : (
        <IndexEmptiness
          effectiveFilter={loaded.filter}
          emptiness={emptiness}
          layout={layout}
          onJump={layoutHandlers.handleDateChange}
        />
      )}
    </section>
  );
}

/**
 * Renders the skeleton of the layout the link names while the first load runs.
 */
function IndexPending(): ReactNode {
  return <LayoutsSkeleton layout={Route.useSearch().layout} />;
}

/**
 * Renders the query controls the toolbar holds, from the link and the handlers that write it.
 */
function IndexQueryControls(
  properties: Readonly<{
    date: FilterDateRange;
    effectiveFilter: EventFilterQuery | undefined;
    facets: readonly FacetFieldsFragment[];
    layout: LayoutName;
    page: null | PageData;
    views: readonly ResolvedView[];
  }>,
): ReactNode {
  const { date, effectiveFilter, facets, layout, page, views } = properties;

  return (
    <QueryBar
      className="contents"
      date={date}
      effectiveFilter={effectiveFilter}
      facets={facets}
      layout={layout}
      page={page}
      views={views}
    />
  );
}
