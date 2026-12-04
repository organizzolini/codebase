import { CalendarDayLink } from "../../../../calendar/events-calendar/components/calendar-day-link/calendar-day-link";
import { DAY_CHIP_CLASS_NAME } from "../../month.constants";
import { getFirstWeekdayDate } from "../../month.utilities";

import type { DayOpener } from "../../month.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A weekday's name, the month's first day, and the day opener. */
export interface CalendarMonthWeekdayProperties {
  className?: string;
  /**
   * The month's first day as `YYYY-MM-DD`.
   */
  firstDay: string;
  /**
   * Whether today falls in this weekday's column of the weeks drawn.
   */
  isToday?: boolean;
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
 * A weekday's name over its column: a click opens the first week, a right click offers more.
 */
export function CalendarMonthWeekday(
  properties: Readonly<CalendarMonthWeekdayProperties>,
): ReactNode {
  const {
    className = "",
    firstDay,
    isToday = false,
    name,
    onOpenDay,
    weekday,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const full = new Date(
    `${getFirstWeekdayDate(firstDay, weekday)}T12:00:00.000Z`,
  ).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long" });
  const month = new Date(`${firstDay}T12:00:00.000Z`).toLocaleDateString(
    "en-US",
    {
      month: "long",
      timeZone: "UTC",
    },
  );
  const tone = isToday
    ? "text-foreground border-foreground/60"
    : "text-muted-foreground";
  const cell = `flex min-w-0 justify-center p-1 ${className}`;
  const chip = `${DAY_CHIP_CLASS_NAME} ${tone}`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (onOpenDay === undefined) {
    return (
      <div
        className={cell}
        data-testid="calendar-month-weekday"
        data-today={isToday || undefined}
        role="columnheader"
      >
        <span className={chip}>{name}</span>
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={cell}
      data-testid="calendar-month-weekday"
      data-today={isToday || undefined}
      role="columnheader"
    >
      <CalendarDayLink
        className={chip}
        day={getFirstWeekdayDate(firstDay, weekday)}
        label={`Open the first week of ${month}, ${full}`}
        level="month"
        onOpen={() => {
          onOpenDay("week", firstDay);
        }}
        onOpenDay={onOpenDay}
        subject={full}
      >
        {name}
      </CalendarDayLink>
    </div>
  );
}
