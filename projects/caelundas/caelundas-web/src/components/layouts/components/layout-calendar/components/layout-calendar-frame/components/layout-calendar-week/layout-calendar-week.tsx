import {
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { SCROLLABLE_EVENTS_CLASS_NAME } from "../../../../layout-calendar.constants";
import { WeekNavigation } from "../week-navigation/week-navigation";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ToolbarNavigation } from "../../../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseLayoutCalendarResult } from "../../../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The grid's source, its scale, and where navigation is reported.
 */
export interface LayoutCalendarWeekProperties {
  calendar: UseLayoutCalendarResult;
  className?: string;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  /**
   * How much of the week the grid shows: the week's seven days, or one.
   */
  scale: "day" | "week";
}

// 🧩 Component

/**
 * Renders the week or day in the vendored event calendar, which draws the grid, all-day row and headings with the renderers handed it.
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
        className={`min-h-0 flex-1 [--ec-event-min-h:2.25rem] ${SCROLLABLE_EVENTS_CLASS_NAME}`}
        onDateChange={onDateChange}
      >
        <WeekNavigation onNavigationChange={onNavigationChange} />
        <EventCalendarContent className={calendar.contentClassName} />
      </ReuiEventCalendar>
    </div>
  );
}
