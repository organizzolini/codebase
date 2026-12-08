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

import {
  getCalendarReloadKey,
  validateCalendarSearch,
} from "../components/calendar/events-calendar/calendar-search.utilities";
import { parseCalendarDate } from "../components/calendar/events-calendar/components/calendar-days/calendar-days.utilities";
import { CalendarEmpty } from "../components/calendar/events-calendar/components/calendar-empty/calendar-empty";
import { CalendarError } from "../components/calendar/events-calendar/components/calendar-error/calendar-error";
import { loadedKeys } from "../components/calendar/events-calendar/components/calendar-loader/calendar-loader.constants";
import { loadCalendar } from "../components/calendar/events-calendar/components/calendar-loader/calendar-loader.utilities";
import { dropUnofferedTags } from "../components/calendar/events-calendar/components/calendar-loader/unoffered-tags.utilities";
import { CalendarSkeleton } from "../components/calendar/events-calendar/components/calendar-skeleton/calendar-skeleton";
import { EventsCalendar } from "../components/calendar/events-calendar/events-calendar";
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
import { useCalendarPages } from "../hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages";
import { useIndexParts } from "../hooks/calendar/use-calendar-viewport/hooks/use-index-parts/use-index-parts";
import { LAYOUT_PERIODS } from "../hooks/layout/use-layout-parameters/layout-names.constants";
import { useLayoutParameters } from "../hooks/layout/use-layout-parameters/use-layout-parameters";
import { useFilterQuery } from "../hooks/query/use-filter-query/use-filter-query";
import { useGroupQuery } from "../hooks/query/use-group-query/use-group-query";
import { useSelectQuery } from "../hooks/query/use-select-query/use-select-query";
import { useSortQuery } from "../hooks/query/use-sort-query/use-sort-query";

import type { CalendarData } from "../components/calendar/events-calendar/components/calendar-loader/calendar-loader.types";
import type { PageData } from "../components/calendar/events-calendar/components/events-api/events-api.types";
import type { EventFilterQuery } from "../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../components/querying/query-bar/components/view-strip/components/views/views.types";
import type {
  EventSortLevelInput,
  FacetFieldsFragment,
} from "../graphql/generated/operations";
import type { UseCalendarPagesResult } from "../hooks/calendar/use-calendar-display/hooks/use-calendar-pages/use-calendar-pages.types";
import type { LayoutName } from "../hooks/layout/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../hooks/layout/use-layout-parameters/use-layout-parameters.types";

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
 * Renders the calendar, with the query operations that read and write the link.
 */
// The day and layout follow the link at once; the events they show catch up when the reload behind them lands.
function IndexCalendar(
  properties: Readonly<{
    isWide: boolean;
    layout: LayoutName;
    layoutHandlers: UseLayoutParametersResult;
    loaded: UseCalendarPagesResult<
      CalendarData &
        Readonly<{
          firstPosition: ReturnType<typeof getFirstPosition>;
          unoffered: ReturnType<typeof dropUnofferedTags>;
        }>
    >;
    timeZone: string;
  }>,
): ReactNode {
  const { isWide, layout, layoutHandlers, loaded, timeZone } = properties;

  // 🪝 Hooks
  const filtering = useFilterQuery({ effectiveFilter: loaded.filter });
  const grouping = useGroupQuery(loaded.facets, {
    effectiveFilter: loaded.filter,
  });
  const selecting = useSelectQuery(layout, loaded.facets);
  const sorting = useSortQuery();
  const search = layoutHandlers.params;
  const day = search["layout.date"];
  const anchor = useMemo(() => parseCalendarDate(day, new Date()), [day]);
  const fields = useMemo(
    () => createEventGroupFields(loaded.facets),
    [loaded.facets],
  );

  // 🏗 Setup
  const menu = { className: "contents", layout, timeZone };
  const selected = selecting.isDefault ? undefined : selecting.value;
  const sort = sorting.isDefault ? undefined : sorting.value;

  // 💪 Handlers
  // The table's headers and the Charts layout still hand over no sorts as `undefined`.
  const handleSortChange = (
    next: readonly EventSortLevelInput[] | undefined,
  ): void => {
    sorting.onChange(next ?? []);
  };
  const eventQuery = {
    fields,
    filter: loaded.filter ?? EMPTY_EVENT_FILTER,
    grouping: grouping.value,
    isDefaultGrouping: grouping.isDefault,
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
            <TableGroupsProvider className="contents">
              <EventQueryContext value={eventQuery}>
                <EventsCalendar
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
                  filters={
                    <IndexQueryControls
                      effectiveFilter={loaded.filter}
                      facets={loaded.facets}
                      layout={layout}
                      menu={menu}
                      page={loaded.page}
                      views={loaded.views}
                    />
                  }
                  firstPosition={loaded.firstPosition}
                  grouping={loaded.grouping}
                  groupOrder={loaded.groupOrder}
                  lastDay={search["layout.end"]}
                  layout={layout}
                  metrics={layout === "table" ? undefined : selected}
                  onAllDayModeChange={layoutHandlers.handleAllDayModeChange}
                  onColumnsChange={selecting.onChange}
                  onDateChange={layoutHandlers.handleDateChange}
                  onDayOpen={layoutHandlers.handleDayOpen}
                  onRangeChange={(range) => {
                    layoutHandlers.handleRangeChange(layout, range);
                  }}
                  onSortChange={handleSortChange}
                  scale={search["layout.scale"]}
                  sort={sort}
                  timeZone={timeZone}
                />
              </EventQueryContext>
            </TableGroupsProvider>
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
    <CalendarEmpty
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
  const {
    getDefaultLayout,
    isWideViewport,
    readTimeZone,
    subscribeToViewport,
  } = useIndexParts();
  const loaded = useCalendarPages(Route.useLoaderData());
  const timeZone = readTimeZone(loaded.dataset);
  const layoutHandlers = useLayoutParameters(timeZone);
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  const navigate = useNavigate({ from: "/" });
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isReloading = Route.useMatch({
    select: (match) => match.isFetching !== false || loaded.isLoadingMore,
  });

  // 🏗 Setup
  const layout = layoutHandlers.params.layout ?? getDefaultLayout(isWide);
  const { unoffered } = loaded;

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
      aria-busy={isReloading}
      className={`relative flex flex-col ${layout === "month" || !isWide ? "min-h-dvh" : "h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      <IndexLoadingMore isLoading={loaded.isLoadingMore} />
      <IndexCalendar
        isWide={isWide}
        layout={layout}
        layoutHandlers={layoutHandlers}
        loaded={loaded}
        timeZone={timeZone}
      />
      {loaded.emptiness === null || isReloading ? null : (
        <IndexEmptiness
          effectiveFilter={loaded.filter}
          emptiness={loaded.emptiness}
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
  return <CalendarSkeleton layout={Route.useSearch().layout} />;
}

/**
 * Renders the query controls the toolbar holds, from the link and the handlers that write it.
 */
function IndexQueryControls(
  properties: Readonly<{
    effectiveFilter: EventFilterQuery | undefined;
    facets: readonly FacetFieldsFragment[];
    layout: LayoutName;
    menu: { className: string; layout: LayoutName; timeZone: string };
    page: null | PageData;
    views: readonly ResolvedView[];
  }>,
): ReactNode {
  const { effectiveFilter, facets, layout, menu, page, views } = properties;

  return (
    <QueryBar
      className="contents"
      display={<CalendarDisplayMenu {...menu} />}
      effectiveFilter={effectiveFilter}
      facets={facets}
      layout={layout}
      layoutStrip={
        <LayoutStrip
          className={menu.className}
          layout={menu.layout}
          timeZone={menu.timeZone}
        />
      }
      page={page}
      views={views}
    />
  );
}
