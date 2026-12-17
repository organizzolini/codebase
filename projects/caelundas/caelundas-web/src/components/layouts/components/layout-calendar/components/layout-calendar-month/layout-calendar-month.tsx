import {
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { LayoutGroupsError } from "../../../../../layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { CalendarMonthGrid } from "../calendar-month-grid/calendar-month-grid";
import { WeekNavigation } from "../week-navigation/week-navigation";

import { useSpanningEvents } from "./hooks/use-spanning-events/use-spanning-events";

import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { GroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { ToolbarNavigation } from "../../../../hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseLayoutCalendarResult } from "../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { AllDayMode } from "../calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The month's calendar, group colors, bars' start, and navigation report.
 */
export interface LayoutCalendarMonthProperties {
  anchor: Date;
  calendar: UseLayoutCalendarResult;
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The state a bar starts in, until its own button sets it; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onOpenDay?: DayOpener | undefined;
  /**
   * What the groups are read by, which the bars' events are read by too.
   */
  query: GroupLevelsQuery;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the month in the vendored event calendar, which moves and titles it, over the app's own grid of day cells.
 */
export function LayoutCalendarMonth(
  properties: Readonly<LayoutCalendarMonthProperties>,
): ReactNode {
  const {
    anchor,
    calendar,
    className,
    groupColors,
    mode,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    query,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { error, events, retry } = useSpanningEvents(query, anchor);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-month"
      style={{ display: "contents" }}
    >
      <LayoutGroupsError
        error={error}
        onRetry={retry}
        subject="month's bars"
      />
      <ReuiEventCalendar<CalendarEventRecord>
        {...calendar.frame}
        {...calendar.grid}
        className="min-h-0 flex-1 [--ec-event-min-h:2.25rem]"
        onDateChange={onDateChange}
      >
        <WeekNavigation onNavigationChange={onNavigationChange} />
        <EventCalendarContent className={calendar.contentClassName}>
          <CalendarMonthGrid
            anchor={anchor}
            groupColors={groupColors}
            mode={mode}
            onOpenDay={onOpenDay}
            spanning={events}
            timeZone={timeZone}
          />
        </EventCalendarContent>
      </ReuiEventCalendar>
    </div>
  );
}
