import { useMemo } from "react";

import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useEventFormat } from "../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import {
  MONTH_CELL_CLASS_NAME,
  MONTH_CLASS_NAME,
} from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { useWeekNumber } from "../../../../../layouts/components/layout-calendar/hooks/use-week-number/use-week-number";
import { BAR_CLASS_NAME } from "../../../../layouts-skeleton.constants";
import { SkeletonPills } from "../../../skeleton-pills/skeleton-pills";
import { SkeletonDate } from "../skeleton-date/skeleton-date";
import { SkeletonPeriod } from "../skeleton-period/skeleton-period";

import type { SkeletonDays } from "../../../../layouts-skeleton.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days whose month it draws.
 */
export interface LayoutCalendarSkeletonProperties {
  className?: string;
  days: SkeletonDays;
}

// 🧩 Component

/**
 * Draws the month's bar, then each week's over its days, all named, with pills for the groups to come.
 */
export function LayoutCalendarSkeleton(
  properties: Readonly<LayoutCalendarSkeletonProperties>,
): ReactNode {
  const {
    className = `${MONTH_CLASS_NAME} min-h-0 overflow-hidden`,
    days: { anchor, today },
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useEventFormat();
  const { getWeekNumber } = useWeekNumber();
  const { firstDay, lastDay, weeks } = useMemo(
    () => getMonthGrid(anchor),
    [anchor],
  );

  // 🏗 Setup
  const toLabel = (label: string): string | undefined =>
    today === undefined ? undefined : label;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-skeleton"
    >
      <div className={BAR_CLASS_NAME}>
        <SkeletonPeriod
          label={toLabel(
            anchor.toLocaleDateString("en-US", {
              month: "long",
              timeZone: "UTC",
            }),
          )}
        />
        <SkeletonPills />
      </div>
      {weeks.map((week) => (
        <div
          key={week[0]}
          className="flex flex-1 flex-col border-b last:border-b-0"
        >
          <div className={BAR_CLASS_NAME}>
            <SkeletonPeriod
              label={toLabel(`Week ${String(getWeekNumber(week[0] ?? ""))}`)}
            />
            <SkeletonPills />
          </div>
          <div className="grid min-h-24 flex-1 grid-cols-7 grid-rows-[minmax(0,1fr)]">
            {week.map((day) => (
              <div
                key={day}
                className={MONTH_CELL_CLASS_NAME}
                data-outside={day < firstDay || day > lastDay || undefined}
                data-testid="layout-calendar-skeleton-day"
              >
                <SkeletonDate
                  className="flex shrink-0 justify-end"
                  isToday={day === today}
                  label={toLabel(
                    formatDayHeading(new Date(`${day}T12:00:00.000Z`), "UTC"),
                  )}
                />
                <SkeletonPills />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
