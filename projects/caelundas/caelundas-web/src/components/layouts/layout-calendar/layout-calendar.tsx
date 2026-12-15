import { useLayoutCalendar } from "../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar";
import { CellGroupOrderingContext } from "../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import { NO_GROUPING } from "./layout-calendar.constants";

import type { CalendarLayoutProperties } from "./layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The calendar's events and layout, and its class name.
 */
export interface LayoutCalendarProperties extends CalendarLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the month, the week or the day in the vendored event calendar, under the toolbar it is handed.
 */
export function LayoutCalendar(
  properties: Readonly<LayoutCalendarProperties>,
): ReactNode {
  const {
    allDayMode,
    anchor,
    className,
    events,
    groupColors,
    grouping = NO_GROUPING,
    layout,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const calendar = useLayoutCalendar(properties);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar"
      style={{ display: "contents" }}
    >
      <CellGroupOrderingContext value={calendar.cellGroupOrdering}>
        {layout === "month" ? (
          <LayoutCalendarMonth
            anchor={anchor}
            calendar={calendar}
            events={events}
            groupColors={groupColors}
            grouping={grouping}
            mode={allDayMode}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
            onOpenDay={onOpenDay}
            timeZone={timeZone}
          />
        ) : (
          <LayoutCalendarWeek
            calendar={calendar}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
            scale={layout}
          />
        )}
      </CellGroupOrderingContext>
    </div>
  );
}
