import { useLayoutCalendar } from "../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import { LayoutCalendarYear } from "./components/layout-calendar-year/layout-calendar-year";

import type { AttributeIndex } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseLayoutCalendarProperties } from "../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Scale-resolved calendar layout inputs and group expansion state.
 */
export interface LayoutCalendarFrameProperties extends CalendarLayoutProperties {
  attributes?: AttributeIndex;
  className?: string;
  fields: UseLayoutCalendarProperties["fields"];
  opening: UseLayoutCalendarProperties["opening"];
}

// 🧩 Component

/**
 * Computes the calendar frame and renders the year, month or week grid.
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
  // The app draws the month and the year, each in a grid of its own; the event calendar draws the rest.
  const Grid = {
    "calendar-day": undefined,
    "calendar-month": LayoutCalendarMonth,
    "calendar-week": undefined,
    "calendar-year": LayoutCalendarYear,
  }[layout];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-frame"
    >
      {Grid === undefined ? (
        <LayoutCalendarWeek
          calendar={calendar}
          onDateChange={onDateChange}
          onNavigationChange={onNavigationChange}
          scale={layout === "calendar-day" ? "day" : "week"}
        />
      ) : (
        <Grid
          anchor={anchor}
          calendar={calendar}
          groupColors={groupColors}
          mode={properties.allDayMode}
          onDateChange={onDateChange}
          onNavigationChange={onNavigationChange}
          onOpenDay={onOpenDay}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
