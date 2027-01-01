import { useMemo } from "react";

import { useDayFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { CalendarPeriodButton } from "../calendar-period-button/calendar-period-button";

import type { DrawnPlace } from "../../../../hooks/use-place-opening/use-place-opening.types";
import type { LayoutTarget } from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day of the grid, its groups, and its menu.
 */
export interface CalendarDayHeadingProperties extends DrawnPlace, LayoutTarget {
  className?: string;
}

// 🧩 Component

/**
 * Heads a day of the hour grid with the button that opens and closes its all-day column.
 */
export function CalendarDayHeading(
  properties: Readonly<CalendarDayHeadingProperties>,
): ReactNode {
  const { className, current, day, groups, onOpenDay, place } = properties;

  // 🪝 Hooks
  const { formatDayHeading, formatDayName } = useDayFormat();
  const date = useMemo(() => new Date(`${day}T12:00:00.000Z`), [day]);
  const { isOpen, toggle } = usePlaceOpening([{ groups, place }]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-day-heading"
    >
      <CalendarPeriodButton
        isOpen={isOpen}
        label={formatDayName(date, "UTC")}
        onToggle={toggle}
        target={{ current, day, onOpenDay }}
      >
        {formatDayHeading(date, "UTC")}
      </CalendarPeriodButton>
    </div>
  );
}
