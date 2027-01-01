import { readDates } from "@codebase/presentation";

import { Layouts } from "../../../layouts/layouts";
import { useCalendarQuery } from "../../../query-bar/hooks/use-calendar-query/use-calendar-query";
import { readDateView } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { LAYOUT_PERIODS } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { QueryBar } from "../../../query-bar/query-bar";
import { useLoadedRead } from "../../hooks/use-loaded-read/use-loaded-read";

import { CalendarProviders } from "./components/calendar-providers/calendar-providers";
import { CalendarSymbolsContext } from "./components/event-glyphs/calendar-symbols.constants";
import { LayoutEmpty } from "./components/layout-empty/layout-empty";
import { useIndexCalendar } from "./hooks/use-index-calendar/use-index-calendar";

import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../../../query-bar/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "./calendar-loader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Loaded calendar data, layout selection, and link handlers for the landing page.
 */
export interface IndexCalendarProperties {
  className?: string;
  isFetching?: boolean;
  /** Whether the page loads, with its attributes when there are none. */
  isLoading?: boolean;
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
    isFetching,
    isLoading = false,
    isWide,
    layout,
    layoutHandlers,
    loaded,
    shown,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const query = useCalendarQuery({
    attributes: loaded.attributes,
    isUnread: isLoading && loaded.attributes.length === 0,
    layout,
    valuedAttributes: loaded.valuedAttributes,
  });
  const derived = useIndexCalendar({
    attributes: loaded.attributes,
    page: loaded.page,
    query,
    search: layoutHandlers.params,
    valuedAttributes: loaded.valuedAttributes,
  });
  const { findPagePlace, findTotal, isLoadedFor } = useLoadedRead();

  // 🏗 Setup
  const search = layoutHandlers.params;
  const view = readDateView(readDates(search.filtering?.rules), layout);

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
          attributes={loaded.attributes}
          className="contents"
          fields={derived.fields}
          filter={search.filtering?.rules}
          layout={layout}
          onFilterChange={derived.handleFilterChange}
          onGroupingChange={derived.handleGroupingChange}
          onSortChange={derived.handleSortChange}
          sort={derived.sort}
          valuedAttributes={loaded.valuedAttributes}
        >
          <Layouts
            anchor={derived.anchor}
            className="min-h-0 flex-1"
            colors={derived.colors}
            columns={query.columns}
            compact={!isWide}
            compare={derived.compare}
            eventFilter={loaded.filter}
            events={loaded.events}
            filters={(date) => (
              <QueryBar
                attributes={loaded.attributes}
                className="contents"
                date={date}
                isLoading={isLoading}
                layout={layout}
                page={findPagePlace(loaded, layout)}
                total={findTotal(loaded, layout)}
                valuedAttributes={loaded.valuedAttributes}
              />
            )}
            filtersBelow={derived.compact}
            firstPosition={derived.firstPosition}
            grouping={loaded.grouping}
            icons={derived.icons}
            isDivided={loaded.isDivided}
            // The sky draws itself, with or without the events.
            isLoading={isLoading && layout !== "skyfield"}
            isStale={!isLoadedFor(loaded, layout, derived.anchor)}
            lastDay={view.lastDay}
            layout={layout}
            loadedMetrics={shown.metrics}
            onColumnsChange={query.onColumnsChange}
            onDateChange={layoutHandlers.handleDateChange}
            onDayOpen={layoutHandlers.handleDayOpen}
            onDayScroll={layoutHandlers.handleDayScroll}
            onRangeChange={(range) => {
              layoutHandlers.handleRangeChange(layout, range);
            }}
            onSortChange={derived.handleSortChange}
            scale={view.scale}
            sort={derived.sort}
            timeZone={timeZone}
            tree={shown.groups}
            valuedAttributes={loaded.valuedAttributes}
          />
        </CalendarProviders>
      </CalendarSymbolsContext>
      {loaded.emptiness === null || isFetching ? null : (
        <LayoutEmpty
          className="pointer-events-none absolute inset-x-0 top-[33dvh] z-40 flex justify-center px-4"
          emptiness={loaded.emptiness}
          onClearFilters={derived.handleFilterClear}
          onJump={layoutHandlers.handleDateChange}
          period={LAYOUT_PERIODS[layout]}
        />
      )}
    </div>
  );
}
