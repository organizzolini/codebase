import {
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { WeekNavigation } from "../week-navigation/week-navigation";

import { CalendarMonthGrid } from "./components/calendar-month-grid/calendar-month-grid";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseLayoutCalendarResult } from "../../../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar.types";
import type { CalendarNavigation } from "../../../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { DayOpener } from "../../../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "../calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the month is drawn from and how its bars start, and where its navigation is reported.
 */
export interface LayoutCalendarMonthProperties {
  anchor: Date;
  calendar: UseLayoutCalendarResult;
  className?: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The state a bar starts in, until its own button sets it; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onOpenDay?: DayOpener | undefined;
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
    events,
    groupColors,
    grouping,
    mode,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    timeZone,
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
      data-testid="layout-calendar-month"
      style={{ display: "contents" }}
    >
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
            events={events}
            groupColors={groupColors}
            grouping={grouping}
            mode={mode}
            onOpenDay={onOpenDay}
            timeZone={timeZone}
          />
        </EventCalendarContent>
      </ReuiEventCalendar>
    </div>
  );
}
