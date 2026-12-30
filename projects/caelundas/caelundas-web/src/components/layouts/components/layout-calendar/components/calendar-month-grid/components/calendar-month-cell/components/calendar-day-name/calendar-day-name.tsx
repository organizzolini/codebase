import { useEventFormat } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The day named, as `YYYY-MM-DD`.
 */
export interface CalendarDayNameProperties {
  className?: string;
  day: string;
}

// 🧩 Component

/**
 * Names a month's day by its weekday and number, the weekday in two letters on a phone, whose cells are narrow.
 */
export function CalendarDayName(
  properties: Readonly<CalendarDayNameProperties>,
): ReactNode {
  // No box of its own, so that the pill around it lays out its text.
  const { className = "contents", day } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useEventFormat();

  // 🏗 Setup
  const heading = formatDayHeading(new Date(`${day}T12:00:00.000Z`), "UTC");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-day-name"
    >
      <span className="whitespace-pre">
        {heading.slice(0, 2)}
        <span className="max-md:hidden">{heading.slice(2, 3)}</span>
        {heading.slice(3)}
      </span>
    </div>
  );
}
