import { CalendarDayLink } from "../../../calendar-day-link/calendar-day-link";
import { getFirstWeekdayDate } from "../../calendar-month.utilities";

import type { DayOpener } from "../../calendar-month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A weekday's name over its column, the month's first day, and the day opener.
 */
export interface CalendarMonthWeekdayProperties {
  className?: string;
  /**
   * The month's first day as `YYYY-MM-DD`.
   */
  firstDay: string;
  name: string;
  /**
   * Opens a level of a day; the name is plain without it.
   */
  onOpenDay?: DayOpener | undefined;
  /**
   * The weekday, Sunday being 0.
   */
  weekday: number;
}

// 🧩 Component

/**
 * Renders a weekday's name over its column: a click opens the week of the month's first day, a right click offers that week or the first day in the month that is this weekday.
 */
export function CalendarMonthWeekday(
  properties: Readonly<CalendarMonthWeekdayProperties>,
): ReactNode {
  const { className = "", firstDay, name, onOpenDay, weekday } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const cell = `text-muted-foreground truncate font-medium ${className}`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (onOpenDay === undefined) {
    return (
      <div
        className={`${cell} px-2 py-1.5`}
        data-testid="calendar-month-weekday"
        role="columnheader"
      >
        {name}
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={cell}
      data-testid="calendar-month-weekday"
      role="columnheader"
    >
      <CalendarDayLink
        className="block px-2 py-1.5"
        day={getFirstWeekdayDate(firstDay, weekday)}
        label={`Open the week of ${firstDay}`}
        level="month"
        onOpen={() => {
          onOpenDay("week", firstDay);
        }}
        onOpenDay={onOpenDay}
      >
        {name}
      </CalendarDayLink>
    </div>
  );
}
