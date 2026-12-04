import {
  createFileRoute,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import { type ReactNode, useMemo, useSyncExternalStore } from "react";

import { CalendarDisplayMenu } from "../components/calendar-controls/calendar-display-menu/calendar-display-menu";
import { CalendarLayoutMenu } from "../components/calendar-controls/calendar-layout-menu/calendar-layout-menu";
import { CalendarEmpty } from "../components/calendar-display/calendar-empty/calendar-empty";
import { CalendarError } from "../components/calendar-display/calendar-error/calendar-error";
import { MetricCatalogProvider } from "../components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider";
import { CalendarSkeleton } from "../components/calendar-display/calendar-skeleton/calendar-skeleton";
import { TableGroupsProvider } from "../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider";
import { parseAllDayMode } from "../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.utilities";
import { loadedKeys } from "../components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.constants";
import { loadCalendar } from "../components/calendar-display/events-calendar/components/calendar-loader/calendar-loader.utilities";
import {
  AGENDA_DAY_COUNT,
  CALENDAR_VIEW_PERIODS,
} from "../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";
import { parseCalendarDate } from "../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { EventsCalendar } from "../components/calendar-display/events-calendar/events-calendar";
import {
  CalendarSymbolsContext,
  DEFAULT_CALENDAR_SYMBOLS,
} from "../components/calendar-events/event-glyphs/calendar-symbols.constants";
import { EventQueryContext } from "../components/calendar-events/event-query-menu/event-query-menu.constants";
import { TagIconsProvider } from "../components/calendar-events/tag-icons-provider/tag-icons-provider";
import { EMPTY_EVENT_FILTER } from "../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.constants";
import { createEventGroupFields } from "../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { CalendarQueryControls } from "../components/calendar-query/calendar-query-controls/calendar-query-controls";
import { dropUnofferedTags } from "../hooks/calendar/use-calendar-search/calendar-search-flags.utilities";
import {
  getCalendarReloadKey,
  readCalendarSearch,
  validateCalendarSearch,
} from "../hooks/calendar/use-calendar-search/calendar-search.utilities";
import { useCalendarSearch } from "../hooks/calendar/use-calendar-search/use-calendar-search";
import { useCalendarViews } from "../hooks/calendar/use-calendar-views/use-calendar-views";
import { useEventsCalendar } from "../hooks/calendar/use-events-calendar/use-events-calendar";
import { useViewport } from "../hooks/calendar/use-viewport/use-viewport";

import type { EventFacet } from "../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarViewName } from "../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { ResolvedPreset } from "../components/calendar-query/calendar-filters/components/presets/presets.types";
import type { UseCalendarSearchResult } from "../hooks/calendar/use-calendar-search/use-calendar-search.types";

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
 * Renders the landing page's heading.
 */
// The calendar fills the viewport in the data's zone; the view the link names wins, else a phone opens on the table, wider on month.
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const { getDefaultCalendarView } = useCalendarViews();
  const { isWideViewport, subscribeToViewport } = useViewport();
  const { readTimeZone } = useEventsCalendar();
  const { dataset, emptiness, events, facets, filter, grouping, presets } =
    Route.useLoaderData();
  // The calendar's own search only: structural sharing hands back the same
  // object when a sky key alone changed, so the page is not rendered again.
  const search = Route.useSearch({
    select: readCalendarSearch,
    structuralSharing: true,
  });
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isReloading = Route.useMatch({
    select: (match) => match.isFetching !== false,
  });
  // The day and view follow the link at once; the events they show catch up
  // when the reload behind them lands.
  const anchor = useMemo(
    () => parseCalendarDate(search.date, new Date()),
    [search.date],
  );

  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const view = search.view ?? getDefaultCalendarView(isWide);
  const timeZone = readTimeZone(dataset);
  const menu = { className: "contents", timeZone, view };

  // 💪 Handlers
  const handlers = useCalendarSearch(timeZone, facets, {
    effectiveFilter: filter,
    unoffered: Route.useLoaderData().unoffered,
  });
  const agendaDays = search.days ?? AGENDA_DAY_COUNT;
  const eventQuery = {
    fields,
    filter: filter ?? EMPTY_EVENT_FILTER,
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
      <CalendarSymbolsContext
        value={search.symbols ?? DEFAULT_CALENDAR_SYMBOLS}
      >
        <MetricCatalogProvider className="contents">
          <TagIconsProvider
            className="contents"
            facets={facets}
          >
            <TableGroupsProvider className="contents">
              <EventQueryContext value={eventQuery}>
                <EventsCalendar
                  agendaDays={agendaDays}
                  allDayMode={parseAllDayMode(search.ad)}
                  anchor={anchor}
                  className="min-h-0 flex-1"
                  colors={search.colors !== false}
                  columns={search.columns}
                  compact={!isWide}
                  compare={search.compare === true}
                  eventFilter={filter}
                  events={events}
                  facets={facets}
                  filters={
                    <IndexQueryControls
                      facets={facets}
                      handlers={handlers}
                      menu={menu}
                      presets={presets}
                      search={search}
                      view={view}
                    />
                  }
                  grouping={grouping}
                  metrics={search.metrics}
                  onAllDayModeChange={handlers.handleAllDayModeChange}
                  onColumnsChange={handlers.handleColumnsChange}
                  onDateChange={handlers.handleDateChange}
                  onDayOpen={handlers.handleDayOpen}
                  onRangeChange={(range) => {
                    handlers.handleRangeChange(view, range);
                  }}
                  onSortChange={handlers.handleSortChange}
                  scale={search.scale}
                  sort={search.sort}
                  timeZone={timeZone}
                  view={view}
                />
              </EventQueryContext>
            </TableGroupsProvider>
          </TagIconsProvider>
        </MetricCatalogProvider>
      </CalendarSymbolsContext>
      {emptiness === null || isReloading ? null : (
        <CalendarEmpty
          className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center px-4"
          emptiness={emptiness}
          onClearFilters={() => {
            handlers.handleFilterChange(EMPTY_EVENT_FILTER);
          }}
          onJump={handlers.handleDateChange}
          period={CALENDAR_VIEW_PERIODS[view]}
        />
      )}
    </section>
  );
}

/**
 * Renders the skeleton of the view the link names while the first load runs.
 */
function IndexPending(): ReactNode {
  return <CalendarSkeleton view={Route.useSearch().view} />;
}

/**
 * Renders the query controls the toolbar holds, from the link and the handlers that write it.
 */
function IndexQueryControls(
  properties: Readonly<{
    facets: readonly EventFacet[];
    handlers: UseCalendarSearchResult;
    menu: { className: string; timeZone: string; view: CalendarViewName };
    presets: readonly ResolvedPreset[];
    search: ReturnType<typeof readCalendarSearch>;
    view: CalendarViewName;
  }>,
): ReactNode {
  const { facets, handlers, menu, presets, search, view } = properties;

  return (
    <CalendarQueryControls
      className="contents"
      columns={search.columns}
      display={<CalendarDisplayMenu {...menu} />}
      facets={facets}
      filter={search.filter}
      fold={search.fold}
      grouping={search.group ?? []}
      isDefaultGrouping={search.group === undefined}
      layout={<CalendarLayoutMenu {...menu} />}
      metrics={search.metrics}
      onColumnsChange={handlers.handleColumnsChange}
      onFilterChange={handlers.handleFilterChange}
      onFoldChange={handlers.handleFoldChange}
      onGroupingChange={handlers.handleGroupingChange}
      onMetricsChange={handlers.handleMetricsChange}
      onSortChange={handlers.handleSortChange}
      onViewChange={handlers.handleViewPresetChange}
      presets={presets}
      sort={search.sort}
      view={view}
    />
  );
}
