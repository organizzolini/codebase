import {
  createFileRoute,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import { type ReactNode, useMemo, useSyncExternalStore } from "react";

import {
  getCalendarReloadKey,
  readCalendarSearch,
  validateCalendarSearch,
} from "../components/calendar/events-calendar/calendar-search.utilities";
import { CalendarEmpty } from "../components/calendar/events-calendar/components/calendar-empty/calendar-empty";
import { CalendarError } from "../components/calendar/events-calendar/components/calendar-error/calendar-error";
import { loadedKeys } from "../components/calendar/events-calendar/components/calendar-loader/calendar-loader.constants";
import { loadCalendar } from "../components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities";
import { CalendarSkeleton } from "../components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton";
import {
  isWideViewport,
  subscribeToViewport,
} from "../components/calendar/events-calendar/components/calendar-window/calendar-viewport.utilities";
import { parseCalendarDate } from "../components/calendar/events-calendar/components/calendar-window/calendar-window.utilities";
import { EventsCalendar } from "../components/calendar/events-calendar/events-calendar";
import { readTimeZone } from "../components/calendar/events-calendar/events-calendar.utilities";
import {
  CalendarSymbolsContext,
  DEFAULT_CALENDAR_SYMBOLS,
} from "../components/events/event-glyphs/calendar-symbols.constants";
import { EventQueryContext } from "../components/events/event-query-menu/event-query-menu.constants";
import { MetricCatalogProvider } from "../components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider";
import { TableGroupsProvider } from "../components/layouts/table/components/table-groups-provider/table-groups-provider";
import { parseAllDayMode } from "../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";
import { CalendarDisplayMenu } from "../components/page/calendar-display-menu/calendar-display-menu";
import { EMPTY_EVENT_FILTER } from "../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { createEventGroupFields } from "../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { LayoutStrip } from "../components/querying/query-bar/components/layout-strip/layout-strip";
import { getFirstPosition } from "../components/querying/query-bar/components/page-strip/page-strip.utilities";
import { QueryBar } from "../components/querying/query-bar/query-bar";
import { TagIconsProvider } from "../components/tags/tag-icons-provider/tag-icons-provider";
import { useCalendarPages } from "../hooks/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages";
import {
  AGENDA_DAY_COUNT,
  LAYOUT_PERIODS,
} from "../hooks/use-layout-params/layout-names.constants";
import { getDefaultLayout } from "../hooks/use-layout-params/layout-names.utilities";
import { useLayoutParams } from "../hooks/use-layout-params/use-layout-params";
import { dropUnofferedTags } from "../hooks/use-query-params/query-params-flags.utilities";
import { useQueryParams } from "../hooks/use-query-params/use-query-params";

import type { EventFacet } from "../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { PageData } from "../components/calendar/events-calendar/components/events-api/events-api.types";
import type { ResolvedView } from "../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { LayoutName } from "../hooks/use-layout-params/layout-names.types";
import type { UseLayoutParamsResult } from "../hooks/use-layout-params/use-layout-params.types";
import type { UseQueryParamsResult } from "../hooks/use-query-params/use-query-params.types";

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

    const search = validateCalendarSearch(location.search);
    const loaded = await loadCalendar(search);

    // What the link names that the menus leave out; the page drops it from the link.
    return {
      ...loaded,
      firstPosition: getFirstPosition(loaded.page),
      unoffered: dropUnofferedTags(
        search,
        createEventGroupFields(loaded.facets),
      ),
    };
  },
});

// 🧩 Component

/**
 * Renders a failed load, retrying by running the loader again.
 */
function IndexError(properties: Readonly<ErrorComponentProps>): ReactNode {
  const { error } = properties;
  // Typed by hand: this route is part of the tree the registered router type
  // is built from, so inferring it here would be circular.
  const router: { invalidate: () => Promise<void> } = useRouter();

  return (
    <CalendarError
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
  const loaded = useCalendarPages(Route.useLoaderData());
  // The calendar's own search only: structural sharing hands back the same
  // object when a sky key alone changed, so the page is not rendered again.
  const search = Route.useSearch({
    select: readCalendarSearch,
    structuralSharing: true,
  });
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isReloading = Route.useMatch({
    select: (match) => match.isFetching !== false || loaded.isLoadingMore,
  });
  // The day and layout follow the link at once; the events they show catch up
  // when the reload behind them lands.
  const day = search["layout.date"];
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(
    () => createEventGroupFields(loaded.facets),
    [loaded.facets],
  );

  // 🏗 Setup
  const layout = search.layout ?? getDefaultLayout(isWide);
  const timeZone = readTimeZone(loaded.dataset);
  const menu = { className: "contents", layout, timeZone };

  // 💪 Handlers
  const layoutHandlers = useLayoutParams(timeZone);
  const queryHandlers = useQueryParams(loaded.facets, {
    effectiveFilter: loaded.filter,
    unoffered: loaded.unoffered,
  });
  const handlers = { ...layoutHandlers, ...queryHandlers };
  const agendaDays = search["layout.days"] ?? AGENDA_DAY_COUNT;
  const eventQuery = {
    fields,
    filter: loaded.filter ?? EMPTY_EVENT_FILTER,
    grouping: search.group ?? [],
    isDefaultGrouping: search.group === undefined,
    onFilterChange: handlers.handleFilterChange,
    onGroupingChange: handlers.handleGroupingChange,
    onSortChange: handlers.handleSortChange,
    sort: search.sort,
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section
      aria-busy={isReloading}
      className="relative flex h-dvh flex-col"
    >
      <h1 className="sr-only">Caelundas</h1>
      <IndexLoadingMore isLoading={loaded.isLoadingMore} />
      <CalendarSymbolsContext
        value={search["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS}
      >
        <MetricCatalogProvider className="contents">
          <TagIconsProvider
            className="contents"
            facets={loaded.facets}
          >
            <TableGroupsProvider className="contents">
              <EventQueryContext value={eventQuery}>
                <EventsCalendar
                  agendaDays={agendaDays}
                  allDayMode={parseAllDayMode(search["layout.ad"])}
                  anchor={anchor}
                  className="min-h-0 flex-1"
                  colors={search["layout.colors"] !== false}
                  columns={search["select.columns"]}
                  compact={!isWide}
                  compare={search["layout.compare"] === true}
                  eventFilter={loaded.filter}
                  events={loaded.events}
                  facets={loaded.facets}
                  filters={
                    <IndexQueryControls
                      facets={loaded.facets}
                      handlers={handlers}
                      layout={layout}
                      menu={menu}
                      page={loaded.page}
                      search={search}
                      views={loaded.views}
                    />
                  }
                  firstPosition={loaded.firstPosition}
                  grouping={loaded.grouping}
                  groupOrder={loaded.groupOrder}
                  layout={layout}
                  metrics={search["select.metrics"]}
                  onAllDayModeChange={handlers.handleAllDayModeChange}
                  onColumnsChange={handlers.handleColumnsChange}
                  onDateChange={handlers.handleDateChange}
                  onDayOpen={handlers.handleDayOpen}
                  onRangeChange={(range) => {
                    handlers.handleRangeChange(layout, range);
                  }}
                  onSortChange={handlers.handleSortChange}
                  scale={search["layout.scale"]}
                  sort={search.sort}
                  timeZone={timeZone}
                />
              </EventQueryContext>
            </TableGroupsProvider>
          </TagIconsProvider>
        </MetricCatalogProvider>
      </CalendarSymbolsContext>
      {loaded.emptiness === null || isReloading ? null : (
        <CalendarEmpty
          className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center px-4"
          emptiness={loaded.emptiness}
          onClearFilters={() => {
            handlers.handleFilterChange(EMPTY_EVENT_FILTER);
          }}
          onJump={handlers.handleDateChange}
          period={LAYOUT_PERIODS[layout]}
        />
      )}
    </section>
  );
}

/**
 * Renders the skeleton of the layout the link names while the first load runs.
 */
function IndexPending(): ReactNode {
  return <CalendarSkeleton layout={Route.useSearch().layout} />;
}

/**
 * Renders the query controls the toolbar holds, from the link and the handlers that write it.
 */
function IndexQueryControls(
  properties: Readonly<{
    facets: readonly EventFacet[];
    handlers: UseLayoutParamsResult & UseQueryParamsResult;
    layout: LayoutName;
    menu: { className: string; layout: LayoutName; timeZone: string };
    page: null | PageData;
    search: ReturnType<typeof readCalendarSearch>;
    views: readonly ResolvedView[];
  }>,
): ReactNode {
  const { facets, handlers, layout, menu, page, search, views } = properties;

  return (
    <QueryBar
      className="contents"
      columns={search["select.columns"]}
      display={<CalendarDisplayMenu {...menu} />}
      facets={facets}
      filter={search.filter}
      fold={search.fold}
      grouping={search.group ?? []}
      isDefaultGrouping={search.group === undefined}
      layout={layout}
      layoutStrip={
        <LayoutStrip
          className={menu.className}
          layout={menu.layout}
          timeZone={menu.timeZone}
        />
      }
      metrics={search["select.metrics"]}
      onColumnsChange={handlers.handleColumnsChange}
      onFilterChange={handlers.handleFilterChange}
      onFoldChange={handlers.handleFoldChange}
      onGroupingChange={handlers.handleGroupingChange}
      onMetricsChange={handlers.handleMetricsChange}
      onPageChange={handlers.handlePageChange}
      onPageSizeChange={handlers.handlePageSizeChange}
      onSortChange={handlers.handleSortChange}
      onViewChange={handlers.handleViewSelect}
      page={page}
      sort={search.sort}
      views={views}
    />
  );
}
