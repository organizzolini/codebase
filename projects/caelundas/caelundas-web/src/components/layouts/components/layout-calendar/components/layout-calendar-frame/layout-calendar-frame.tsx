import { useLayoutCalendar } from "../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";

import type { TagTree } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { UseLayoutCalendarProperties } from "../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Scale-resolved calendar layout inputs and group expansion state.
 */
export interface LayoutCalendarFrameProperties extends CalendarLayoutProperties {
  className?: string;
  fields: UseLayoutCalendarProperties["fields"];
  opening: UseLayoutCalendarProperties["opening"];
  tags?: TagTree;
}

// 🧩 Component

/**
 * Computes the calendar frame and renders either the month grid or week grid.
 */
export function LayoutCalendarFrame(
  properties: Readonly<LayoutCalendarFrameProperties>,
): ReactNode {
  const {
    anchor,
    className,
    groupColors,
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
      data-testid="layout-calendar-frame"
    >
      {layout === "calendar-month" ? (
        <LayoutCalendarMonth
          anchor={anchor}
          calendar={calendar}
          groupColors={groupColors}
          mode={properties.allDayMode}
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
          scale={layout === "calendar-day" ? "day" : "week"}
        />
      )}
    </div>
  );
}
