import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import {
  addCalendarDays,
  listThroughSpans,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useDayFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { useSpanGroups } from "../../../../hooks/use-span-groups/use-span-groups";
import { CalendarAllDayControl } from "../calendar-all-day-control/calendar-all-day-control";

import type { LayoutOpening } from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day of the week or day view, and its menu.
 */
export interface CalendarDayHeadingProperties extends LayoutOpening {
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
  const { toPlace } = useOpenPlaces();
  const { toSpanGroups } = useSpanGroups({ groupColors: undefined, timeZone });
  const place = toPlace("all-day", day);
  const date = useMemo(() => new Date(`${day}T12:00:00.000Z`), [day]);
  const groups = useMemo(() => {
    const weekday = current === "week" ? date.getUTCDay() : 0;
    const first = addCalendarDays(day, -weekday);
    const last = current === "week" ? addCalendarDays(first, 6) : first;
    // The spans the load counted: each day's, then the week's, which one day has not.
    const spans = listThroughSpans([first, last]);
    const [span] = spans.slice(weekday);

    return span === undefined
      ? null
      : toSpanGroups({
          leftOut: current === "week" ? spans.at(-1) : undefined,
          place,
          span,
        });
  }, [current, date, day, place, toSpanGroups]);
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
      <CalendarAllDayControl
        isOpen={isOpen}
        label={formatDayHeading(date, "UTC")}
        name={formatDayName(date, "UTC")}
        onToggle={toggle}
        opening={{ current, day, onOpenDay }}
      />
    </div>
  );
}
