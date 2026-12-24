import { Layouts } from "../../../layouts/layouts";
import { readDateView } from "../../../query-bar/components/date-facet/date-facet.utilities";
import { LAYOUT_PERIODS } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { useCalendarQuery } from "../../../query-bar/hooks/use-calendar-query/use-calendar-query";
import { QueryBar } from "../../../query-bar/query-bar";
import { findPagePlace } from "../../calendar-page-place.utilities";

import { CalendarProviders } from "./components/calendar-providers/calendar-providers";
import { CalendarSymbolsContext } from "./components/event-glyphs/calendar-symbols.constants";
import { LayoutEmpty } from "./components/layout-empty/layout-empty";
import { useIndexCalendar } from "./hooks/use-index-calendar/use-index-calendar";

import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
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
  const query = useCalendarQuery({ facets: loaded.facets, layout });
  const derived = useIndexCalendar({
    facets: loaded.facets,
    layout,
    page: loaded.page,
    query,
    search: layoutHandlers.params,
  });

  // 🏗 Setup
  const search = layoutHandlers.params;
  const view = readDateView(search.filter, layout);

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
        <CalendarProviders
          className="contents"
          facets={loaded.facets}
          fields={derived.fields}
          filter={search.filter}
          layout={layout}
          onFilterChange={derived.handleFilterChange}
          onSortChange={derived.handleSortChange}
          sort={derived.sort}
        >
          <Layouts
            allDayMode={derived.allDayMode}
            anchor={derived.anchor}
            className="min-h-0 flex-1"
            colors={derived.colors}
            columns={query.columns}
            compact={!isWide}
            compare={derived.compare}
            eventFilter={loaded.filter}
            events={loaded.events}
            facets={loaded.facets}
            filters={(date) => (
              <QueryBar
                className="contents"
                date={date}
                facets={loaded.facets}
                layout={layout}
                page={findPagePlace(loaded, layout)}
              />
            )}
            firstPosition={derived.firstPosition}
            grouping={loaded.grouping}
            lastDay={view.lastDay}
            layout={layout}
            loadedMetrics={shown.metrics}
            onAllDayModeChange={layoutHandlers.handleAllDayModeChange}
            onColumnsChange={query.onColumnsChange}
            onDateChange={layoutHandlers.handleDateChange}
            onDayOpen={layoutHandlers.handleDayOpen}
            onRangeChange={(range) => {
              layoutHandlers.handleRangeChange(layout, range);
            }}
            onSortChange={derived.handleSortChange}
            scale={view.scale}
            sort={derived.sort}
            timeZone={timeZone}
            tree={shown.groups}
          />
        </CalendarProviders>
      </CalendarSymbolsContext>
      {loaded.emptiness === null || isFetching ? null : (
        <LayoutEmpty
          className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center px-4"
          emptiness={loaded.emptiness}
          onClearFilters={derived.handleFilterClear}
          onJump={layoutHandlers.handleDateChange}
          period={LAYOUT_PERIODS[layout]}
        />
      )}
    </div>
  );
}
