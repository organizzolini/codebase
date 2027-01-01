import {
  type DateRangeNavigation,
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { SCROLLABLE_EVENTS_CLASS_NAME } from "../../../../layout-calendar.constants";
import { CalendarHourGrid } from "../../../calendar-hour-grid/calendar-hour-grid";
import { WeekNavigation } from "../week-navigation/week-navigation";

import {
  PHONE_HEIGHT_CLASS_NAME,
  WEEK_GUTTER_CLASS_NAME,
} from "./layout-calendar-week.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { UseLayoutCalendarResult } from "../../../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { CalendarHourGridProperties } from "../../../calendar-hour-grid/calendar-hour-grid";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The grid's source, its scale, and where navigation is reported.
 */
export interface LayoutCalendarWeekProperties {
  calendar: UseLayoutCalendarResult;
  className?: string;
  /**
   * The days and events of the hours.
   */
  hours: Omit<CalendarHourGridProperties, "blocks" | "className" | "scale">;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
  /**
   * How much of the week the grid shows: the week's seven days, or one.
   */
  scale: "day" | "week";
}

// 🧩 Component

/**
 * Renders the week or day in the vendored event calendar, which steps through the dates and draws each event of the hour grid.
 */
export function LayoutCalendarWeek(
  properties: Readonly<LayoutCalendarWeekProperties>,
): ReactNode {
  const {
    calendar,
    className,
    hours,
    onDateChange,
    onNavigationChange,
    scale,
  } = properties;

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
        className={`min-h-0 flex-1 [--ec-event-min-h:2.25rem] ${SCROLLABLE_EVENTS_CLASS_NAME}`}
        onDateChange={onDateChange}
      >
        <WeekNavigation onNavigationChange={onNavigationChange} />
        <EventCalendarContent>
          <CalendarHourGrid
            {...hours}
            blocks={calendar.blocks}
            className={`flex min-h-0 flex-1 flex-col ${hours.compact ? PHONE_HEIGHT_CLASS_NAME : ""} ${scale === "week" ? WEEK_GUTTER_CLASS_NAME : ""}`}
            scale={scale}
          />
        </EventCalendarContent>
      </ReuiEventCalendar>
    </div>
  );
}
