import {
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { WeekNavigation } from "../week-navigation/week-navigation";

import type { UseLayoutCalendarResult } from "../../../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar.types";
import type { CalendarNavigation } from "../../../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the hour grid is drawn from, the scale it shows, and where its navigation is reported.
 */
export interface LayoutCalendarWeekProperties {
  calendar: UseLayoutCalendarResult;
  className?: string;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  /**
   * How much of the week the grid shows: the week's seven days, or one.
   */
  scale: "day" | "week";
}

// 🧩 Component

/**
 * Renders the week or the day in the vendored event calendar, which draws its hour grid, all-day row and day headings with the renderers it is handed.
 */
export function LayoutCalendarWeek(
  properties: Readonly<LayoutCalendarWeekProperties>,
): ReactNode {
  const { calendar, className, onDateChange, onNavigationChange, scale } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-scale={scale}
      data-testid="layout-calendar-week"
      style={{ display: "contents" }}
    >
      <ReuiEventCalendar<CalendarEventRecord>
        {...calendar.frame}
        {...calendar.grid}
        className="min-h-0 flex-1 [--ec-event-min-h:2.25rem]"
        onDateChange={onDateChange}
      >
        <WeekNavigation onNavigationChange={onNavigationChange} />
        <EventCalendarContent className={calendar.contentClassName} />
      </ReuiEventCalendar>
    </div>
  );
}
