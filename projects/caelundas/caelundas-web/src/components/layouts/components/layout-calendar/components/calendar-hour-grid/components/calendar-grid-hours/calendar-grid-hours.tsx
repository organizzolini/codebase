import {
  EventCalendarNowIndicator,
  EventCalendarTimeGutter,
} from "@codebase/presentation";

import { WEEK_DAYS } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import { HOUR_SLOTS, LABEL_DAYS } from "../../calendar-hour-grid.constants";
import { CalendarGridRow } from "../calendar-grid-row/calendar-grid-row";

import { CalendarHourColumn } from "./components/calendar-hour-column/calendar-hour-column";

import type { CalendarGridPartProperties } from "../../calendar-hour-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days whose hours to draw.
 */
export interface CalendarGridHoursProperties extends CalendarGridPartProperties {
  className?: string;
  /**
   * Whether the present's line crosses its whole week, not its day alone.
   */
  isNowWeekly: boolean;
}

// 🧩 Component

/**
 * Draws the hours of every day beside their labels, with the present's line over them.
 */
export function CalendarGridHours(
  properties: Readonly<CalendarGridHoursProperties>,
): ReactNode {
  const {
    className = "flex min-h-0 min-w-0 flex-1",
    days,
    geometry,
    getEdge,
    isNowWeekly,
    window,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const columns = days.flatMap((day) => day.columns);
  const dates = days.map(({ date }) => date);
  const nowDays = isNowWeekly ? WEEK_DAYS : 1;
  const nowSpans = isNowWeekly ? geometry.weeks : geometry.days;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-grid-hours"
    >
      <CalendarGridRow
        // A hovered event rises over the others, never over the headings.
        className="isolate flex min-h-0 min-w-0 flex-1"
        gutter={
          <EventCalendarTimeGutter
            days={LABEL_DAYS}
            interval={60}
            slots={HOUR_SLOTS}
            startHour={0}
          />
        }
        label="Hours"
        overlay={nowSpans.map(({ id, start, width }, index) => (
          <div
            key={id}
            className="pointer-events-none absolute inset-y-0 [--ec-gutter-width:0px]"
            style={{ insetInlineStart: start, width }}
          >
            <EventCalendarNowIndicator
              days={dates.slice(index * nowDays, (index + 1) * nowDays)}
              endHour={24}
              startHour={0}
            />
          </div>
        ))}
        spans={geometry.columns}
        width={geometry.width}
        window={window}
        isHours
      >
        {(index) => {
          const column = columns[index];
          const span = geometry.columns[index];

          return column === undefined || span === undefined ? null : (
            <CalendarHourColumn
              className={getEdge(column.isLast)}
              column={column}
              span={span}
              window={window}
            />
          );
        }}
      </CalendarGridRow>
    </div>
  );
}
