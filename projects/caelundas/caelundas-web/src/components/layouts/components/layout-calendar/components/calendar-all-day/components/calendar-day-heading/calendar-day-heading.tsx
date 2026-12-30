import { useMemo } from "react";

import {
  addCalendarDays,
  listThroughSpans,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useDayFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { useSpanGroups } from "../../../../hooks/use-span-groups/use-span-groups";
import { useDayColumn } from "../../hooks/use-day-column/use-day-column";
import { CalendarPeriodButton } from "../calendar-period-button/calendar-period-button";

import type { LayoutTarget } from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day of the week or day view, and its menu.
 */
export interface CalendarDayHeadingProperties extends LayoutTarget {
  className?: string;
  timeZone: string;
}

// 🧩 Component

/**
 * Heads a day of the hour grid with the button that opens and closes its all-day column.
 */
export function CalendarDayHeading(
  properties: Readonly<CalendarDayHeadingProperties>,
): ReactNode {
  const { className, current, day, onOpenDay, timeZone } = properties;

  // 🪝 Hooks
  const { formatDayHeading, formatDayName } = useDayFormat();
  const { toSpanGroups } = useSpanGroups({ groupColors: undefined, timeZone });
  const { toColumn } = useDayColumn({ toSpanGroups });
  const date = useMemo(() => new Date(`${day}T12:00:00.000Z`), [day]);
  const column = useMemo(() => {
    const first = addCalendarDays(day, -date.getUTCDay());
    // The week's own row draws what runs through it; a day alone has none.
    const week =
      current === "week"
        ? listThroughSpans([first, addCalendarDays(first, 6)]).at(-1)
        : undefined;

    return toColumn(day, week);
  }, [current, date, day, toColumn]);
  const { isOpen, toggle } = usePlaceOpening([column]);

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
