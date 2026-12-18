import { EMPTY_EVENT_FILTER } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useFilterQuery } from "../query-bar/components/filter-strip/hooks/use-filter-query/use-filter-query";
import { LAYOUT_PERIODS } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import { CalendarContent } from "./components/calendar-content/calendar-content";
import { CalendarProviders } from "./components/calendar-providers/calendar-providers";
import { CalendarSymbolsContext } from "./components/event-glyphs/calendar-symbols.constants";
import { LayoutEmpty } from "./components/layout-empty/layout-empty";
import { useIndexCalendar } from "./hooks/use-index-calendar/use-index-calendar";

import type { LayoutName } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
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
  const derived = useIndexCalendar({
    facets: loaded.facets,
    page: loaded.page,
    search: layoutHandlers.params,
  });

  // 🏗 Setup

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
          effectiveFilter={loaded.filter}
          facets={loaded.facets}
          fields={derived.fields}
          layout={layout}
          onFilterChange={filtering.onChange}
          onSortChange={derived.handleSortChange}
          sort={derived.sort}
        >
          <CalendarContent
            className="contents"
            derived={derived}
            isWide={isWide}
            layout={layout}
            layoutHandlers={layoutHandlers}
            loaded={loaded}
            shown={shown}
            timeZone={timeZone}
          />
        </CalendarProviders>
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
