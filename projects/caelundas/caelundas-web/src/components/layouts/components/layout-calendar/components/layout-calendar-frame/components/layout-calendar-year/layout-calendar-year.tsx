import { useLayoutEffect } from "react";

import {
  EventCalendarContent,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { CalendarYearGrid } from "../calendar-year-grid/calendar-year-grid";

import { useYearNavigation } from "./hooks/use-year-navigation/use-year-navigation";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ToolbarNavigation } from "../../../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseLayoutCalendarResult } from "../../../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The year's calendar, group colors, bars' start, and navigation report.
 */
export interface LayoutCalendarYearProperties {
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
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the app's own grid of month cells in the vendored event calendar, which has no year, so moves and titles it itself.
 */
export function LayoutCalendarYear(
  properties: Readonly<LayoutCalendarYearProperties>,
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
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { navigation } = useYearNavigation({ anchor, onDateChange });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, so the toolbar never shows the title of the view before.
  useLayoutEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-year"
      style={{ display: "contents" }}
    >
      <ReuiEventCalendar<CalendarEventRecord>
        {...calendar.frame}
        {...calendar.grid}
        className="min-h-0 flex-1 [--ec-event-min-h:2.25rem]"
        onDateChange={onDateChange}
      >
        <EventCalendarContent className={calendar.contentClassName}>
          <CalendarYearGrid
            anchor={anchor}
            groupColors={groupColors}
            mode={mode}
            onOpenDay={onOpenDay}
            timeZone={timeZone}
          />
        </EventCalendarContent>
      </ReuiEventCalendar>
    </div>
  );
}
