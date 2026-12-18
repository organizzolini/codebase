import { Layouts } from "../../../layouts/layouts";
import { findPagePlace } from "../../../query-bar/components/layout-strips/components/page-strip/calendar-page-place.utilities";
import { useSelectQuery } from "../../../query-bar/components/select-strip/hooks/use-select-query/use-select-query";
import { QueryBar } from "../../../query-bar/query-bar";

import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";
import type { CalendarData } from "../../calendar-loader.types";
import type { UseIndexCalendarResult } from "../../hooks/use-index-calendar/use-index-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Loaded calendar state and handlers rendered by the active layout.
 */
export interface CalendarContentProperties {
  className?: string;
  derived: UseIndexCalendarResult;
  isWide: boolean;
  layout: LayoutName;
  layoutHandlers: UseLayoutParametersResult;
  loaded: CalendarData;
  shown: Pick<CalendarData, "groups" | "metrics">;
  timeZone: string;
}

// 🧩 Component

/**
 * Connects selected columns, query bar strips, and the active calendar layout.
 */
export function CalendarContent(
  properties: Readonly<CalendarContentProperties>,
): ReactNode {
  const {
    className,
    derived,
    isWide,
    layout,
    layoutHandlers,
    loaded,
    shown,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const selecting = useSelectQuery(layout, loaded.facets);

  // 🏗 Setup
  const search = layoutHandlers.params;
  const columns =
    layout === "table" && !selecting.isDefault ? selecting.value : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-content"
    >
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
    </div>
  );
}
