import { EventQueryContext } from "../layouts/components/event-menu/event-menu.constants";
import { CalendarSymbolsContext } from "../layouts/components/tag-lead/components/event-glyphs/calendar-symbols.constants";
import { Layouts } from "../layouts/layouts";
import { EMPTY_EVENT_FILTER } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useFilterQuery } from "../query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query";
import { useGroupQuery } from "../query-bar/components/group-strip/hooks/use-group-query/use-group-query";
import { LAYOUT_PERIODS } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { findPagePlace } from "../query-bar/components/page-strip/calendar-page-place.utilities";
import { useSelectQuery } from "../query-bar/components/select-strip/hooks/use-select-query/use-select-query";
import { QueryBar } from "../query-bar/query-bar";

import { LayoutEmpty } from "./components/layout-empty/layout-empty";
import { useOpenQuery } from "./components/layout-groups-provider/hooks/use-open-query/use-open-query";
import { LayoutGroupsProvider } from "./components/layout-groups-provider/layout-groups-provider";
import { MetricCatalogProvider } from "./components/metric-catalog-provider/metric-catalog-provider";
import { TagIconsProvider } from "./components/tag-icons-provider/tag-icons-provider";
import { useIndexCalendar } from "./hooks/use-index-calendar/use-index-calendar";

import type { LayoutName } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "./calendar-loader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Loaded calendar data, layout selection, and link handlers for the landing page.
 */
export interface IndexCalendarProperties {
  className?: string;
  isFetching?: boolean;
  isWide: boolean;
  layout: LayoutName;
  layoutHandlers: UseLayoutParametersResult;
  loaded: CalendarData;
  shown: Pick<CalendarData, "groups" | "metrics">;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the calendar with its providers, query controls, and emptiness status notice.
 */
export function IndexCalendar(
  properties: Readonly<IndexCalendarProperties>,
): ReactNode {
  const {
    className,
    isFetching = false,
    isWide,
    layout,
    layoutHandlers,
    loaded,
    shown,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const filtering = useFilterQuery({ effectiveFilter: loaded.filter });
  const grouping = useGroupQuery(loaded.facets, {
    effectiveFilter: loaded.filter,
    layout,
  });
  const selecting = useSelectQuery(layout, loaded.facets);
  const opening = useOpenQuery();
  const search = layoutHandlers.params;
  const derived = useIndexCalendar({
    facets: loaded.facets,
    page: loaded.page,
    search,
  });

  // 🏗 Setup
  const columns =
    layout === "table" && !selecting.isDefault ? selecting.value : undefined;
  const eventQuery = {
    fields: derived.fields,
    filter: loaded.filter ?? EMPTY_EVENT_FILTER,
    grouping: grouping.value,
    isDefaultGrouping: grouping.isDefault,
    layout,
    onFilterChange: filtering.onChange,
    onGroupingChange: grouping.onChange,
    onSortChange: derived.handleSortChange,
    sort: derived.sort,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="index-calendar"
    >
      <CalendarSymbolsContext value={derived.symbols}>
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
                  allDayMode={derived.allDayMode}
                  anchor={derived.anchor}
                  className="min-h-0 flex-1"
                  colors={derived.colors}
                  columns={columns}
                  compact={!isWide}
                  compare={derived.compare}
                  eventFilter={loaded.filter}
                  events={loaded.events}
                  facets={loaded.facets}
                  filters={(date) => (
                    <QueryBar
                      className="contents"
                      date={date}
                      effectiveFilter={loaded.filter}
                      facets={loaded.facets}
                      layout={layout}
                      page={findPagePlace(loaded, layout)}
                      views={loaded.views}
                    />
                  )}
                  firstPosition={derived.firstPosition}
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
                  onSortChange={derived.handleSortChange}
                  scale={search["layout.scale"]}
                  sort={derived.sort}
                  spanning={loaded.spanning}
                  timeZone={timeZone}
                  tree={shown.groups}
                />
              </EventQueryContext>
            </LayoutGroupsProvider>
          </TagIconsProvider>
        </MetricCatalogProvider>
      </CalendarSymbolsContext>
      {loaded.emptiness === null || isFetching ? null : (
        <LayoutEmpty
          className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center px-4"
          emptiness={loaded.emptiness}
          onClearFilters={() => {
            filtering.onChange(EMPTY_EVENT_FILTER);
          }}
          onJump={layoutHandlers.handleDateChange}
          period={LAYOUT_PERIODS[layout]}
        />
      )}
    </div>
  );
}
