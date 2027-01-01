import {
  EVENT_TRACK_WIDTH,
  EventCalendarEvent,
  minuteBlockStyle,
} from "@codebase/presentation";

import { useDayFormat } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";

import {
  CHIP_CLASS_NAMES,
  COMPACT_MINUTES,
  HOUR_COLUMN_STYLE,
  LANE_LAYER,
} from "./calendar-hour-column.constants";

import type {
  GridSpan,
  GridWindow,
  HourColumn,
} from "../../../../calendar-hour-grid.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * The column to draw.
 */
export interface CalendarHourColumnProperties {
  className?: string;
  column: HourColumn;
  span: GridSpan;
  /**
   * The stretch of the page to draw, for a crowded column is far wider.
   */
  window: GridWindow;
}

// 🧩 Component

/**
 * Draws a column's events over its hours, side by side where they overlap.
 */
export function CalendarHourColumn(
  properties: Readonly<CalendarHourColumnProperties>,
): ReactNode {
  const {
    className,
    column,
    span,
    window: [from, to],
  } = properties;

  // 🪝 Hooks
  const { formatDayName } = useDayFormat();

  // 🏗 Setup
  const names = [
    formatDayName(new Date(`${column.day}T12:00:00.000Z`), "UTC"),
    ...column.groups.map((group) => group.label),
  ];
  const shown: HourColumn["segments"][number][] = [];

  // A loop rather than a filter keeps the call stack shallow.
  for (const segment of column.segments) {
    const { column: lane = 0, columnCount = 1, columnSpan = 1 } = segment;
    const laneWidth = span.width / columnCount;
    const start = span.start + lane * laneWidth;

    if (start < to && start + columnSpan * laneWidth > from) {
      shown.push(segment);
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-hour-column"
    >
      <div
        aria-label={names.join(", ")}
        className="relative min-w-0"
        data-slot="event-calendar-day-column"
        role="group"
        style={HOUR_COLUMN_STYLE}
      >
        {shown.map((segment) => {
          const {
            column: lane = 0,
            columnCount = 1,
            columnSpan = 1,
            endMin: endMinimum = 0,
            occurrence,
            startMin: startMinimum = 0,
          } = segment;
          const chip =
            endMinimum - startMinimum < COMPACT_MINUTES
              ? CHIP_CLASS_NAMES.compact
              : CHIP_CLASS_NAMES.stacked;

          return (
            <div
              key={occurrence.key}
              className="absolute z-(--ec-z) min-h-(--ec-event-min-h,1.5rem) px-0.5 hover:z-40"
              style={
                {
                  ...minuteBlockStyle(startMinimum, endMinimum, 0),
                  "--ec-z": LANE_LAYER + lane,
                  left: `calc(${EVENT_TRACK_WIDTH} * ${String(lane / columnCount)})`,
                  width: `calc(${EVENT_TRACK_WIDTH} * ${String(columnSpan / columnCount)})`,
                } as CSSProperties
              }
            >
              <EventCalendarEvent
                className={`${chip} ${columnCount > 1 ? CHIP_CLASS_NAMES.ringed : ""}`}
                segment={segment}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
