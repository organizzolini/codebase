import {
  createFileRoute,
  redirect,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useEffect, useMemo, useSyncExternalStore } from "react";

import { LayoutEmpty } from "../components/layout-empty/layout-empty";
import { LayoutError } from "../components/layout-error/layout-error";
import { useOpenQuery } from "../components/layout-groups-provider/hooks/use-open-query/use-open-query";
import { LayoutGroupsProvider } from "../components/layout-groups-provider/layout-groups-provider";
import { useWidthReload } from "../components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload";
import { useIndexParts } from "../components/layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { LayoutsSkeleton } from "../components/layouts-skeleton/layouts-skeleton";
import { loadCalendar } from "../components/layouts/calendar-loader.utilities";
import {
  CalendarSymbolsContext,
  DEFAULT_CALENDAR_SYMBOLS,
} from "../components/layouts/components/event-glyphs/calendar-symbols.constants";
import { EventQueryContext } from "../components/layouts/components/event-menu/event-menu.constants";
import { parseAllDayMode } from "../components/layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities";
import { parseCalendarDate } from "../components/layouts/hooks/use-calendar-days/calendar-days.utilities";
import { Layouts } from "../components/layouts/layouts";
import { MetricCatalogProvider } from "../components/metric-catalog-provider/metric-catalog-provider";
import {
  answerReload,
  readFollowing,
} from "../components/query-bar/calendar-follow.utilities";
import { EMPTY_EVENT_FILTER } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useFilterQuery } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query";
import { useGroupQuery } from "../components/query-bar/components/group-strip/hooks/use-group-query/use-group-query";
import {
  createEventGroupFields,
  validateCalendarSearch,
} from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { LAYOUT_PERIODS } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { useLayoutParameters } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters";
import {
  findLoadedFor,
  findPagePlace,
} from "../components/query-bar/components/page-strip/calendar-page-place.utilities";
import { useSelectQuery } from "../components/query-bar/components/select-strip/hooks/use-select-query/use-select-query";
import { useSortQuery } from "../components/query-bar/components/sort-strip/hooks/use-sort-query/use-sort-query";
import { OPENING_VIEW_SEARCH } from "../components/query-bar/components/view-strip/view-strip.constants";
import { useUnofferedTags } from "../components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags";
import { QueryBar } from "../components/query-bar/query-bar";
import { TagIconsProvider } from "../components/tag-icons-provider/tag-icons-provider";

import type { PageData } from "../components/layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { CalendarData } from "../components/layouts/calendar-loader.types";
import type { FilterDateRange } from "../components/query-bar/components/filter-strip/filter-strip.types";
import type { EventFilterQuery } from "../components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../components/query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { QuerySortLevel } from "../components/query-bar/components/sort-strip/sort-strip.types";
import type { FacetFieldsFragment } from "../graphql/generated/operations";
import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The calendar reads only in the browser: the events come from the Caelundas API, and a slow first load shows a skeleton.
//
// Later loads reload in the background, so the page stays up; search is read from the location, not loader dependencies.
export const Route = createFileRoute("/")({
  beforeLoad: ({ cause, search }) => {
    if (
      cause !== "stay" &&
      search.filter === undefined &&
      search.group === undefined &&
      search.sort === undefined
    ) {
      redirect({
        replace: true,
        search: { ...search, ...OPENING_VIEW_SEARCH },
        throw: true,
        to: "/",
      });
    }
  },
  component: IndexPage,
  errorComponent: IndexError,
  // The tab is named for the application, not for the project it is built in.
  head: () => ({ meta: [{ title: "Caelundas" }] }),
  pendingComponent: IndexPending,
  pendingMs: 200,
  // A change to the backdrop's keys alone skips even the reload, unless a load runs, which it joins.
  shouldReload: ({ location, preload }) =>
    answerReload(location.search, { isPreload: preload }),
  ssr: false,
  validateSearch: validateCalendarSearch,

  // A link that arrives while this runs is read before it returns, as the router hands that link the running load's answer.
  loader: async ({ abortController, location, preload }) =>
    readFollowing(location.search, {
      abortController,
      isPreload: preload,
      read: async (search, signal) =>
        loadCalendar(validateCalendarSearch(search), signal),
    }),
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
    loaded: CalendarData;
    shown: Pick<CalendarData, "groups" | "metrics">;
    timeZone: string;
  }>,
): ReactNode {
  const { isWide, layout, layoutHandlers, loaded, shown, timeZone } =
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
  const firstPosition =
    loaded.page === null
      ? undefined
      : (loaded.page.page - 1) * loaded.page.limit + 1;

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
                      page={findPagePlace(loaded, layout)}
                    />
                  )}
                  firstPosition={firstPosition}
                  grouping={loaded.grouping}
                  lastDay={search["layout.end"]}
                  layout={layout}
                  loadedMetrics={shown.metrics}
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
                  spanning={loaded.spanning}
                  timeZone={timeZone}
                  tree={shown.groups}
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
  const loaded = Route.useLoaderData();
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isFetching = Route.useMatch({
    select: (match) => match.isFetching === "loader",
  });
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

  const { emptiness } = loaded;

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
      aria-busy={isFetching}
      className={`relative flex flex-col ${isWide ? "h-dvh" : "min-h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      <IndexCalendar
        isWide={isWide}
        layout={layout}
        layoutHandlers={layoutHandlers}
        loaded={loaded}
        shown={findLoadedFor(loaded, layout)}
        timeZone={timeZone}
      />
      {emptiness === null || isFetching ? null : (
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
  }>,
): ReactNode {
  const { date, effectiveFilter, facets, layout, page } = properties;

  return (
    <QueryBar
      className="contents"
      date={date}
      effectiveFilter={effectiveFilter}
      facets={facets}
      layout={layout}
      page={page}
    />
  );
}
