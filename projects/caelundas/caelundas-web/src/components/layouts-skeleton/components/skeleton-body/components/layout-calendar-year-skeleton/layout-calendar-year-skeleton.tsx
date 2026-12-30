import { Fragment, useMemo } from "react";

import {
  MONTH_CELL_CLASS_NAME,
  MONTH_CLASS_NAME,
} from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { useYearPeriods } from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/hooks/use-year-periods/use-year-periods";
import { BAR_CLASS_NAME } from "../../../../layouts-skeleton.constants";
import { SkeletonPills } from "../../../skeleton-pills/skeleton-pills";
import { SkeletonDate } from "../skeleton-date/skeleton-date";
import { SkeletonPeriod } from "../skeleton-period/skeleton-period";

import type { SkeletonDays } from "../../../../layouts-skeleton.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days whose year it draws.
 */
export interface LayoutCalendarYearSkeletonProperties {
  className?: string;
  days: SkeletonDays;
}

// 🧩 Component

/**
 * Draws the bars of the year, its halves and quarters over their months, all named, with pills for the groups to come.
 */
export function LayoutCalendarYearSkeleton(
  properties: Readonly<LayoutCalendarYearSkeletonProperties>,
): ReactNode {
  const {
    className = `${MONTH_CLASS_NAME} min-h-0 overflow-hidden`,
    days: { anchor, today },
  } = properties;

  // 🪝 Hooks
  const { getYearGrid } = useYearPeriods();
  const grid = useMemo(() => getYearGrid(anchor), [anchor, getYearGrid]);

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
      data-testid="layout-calendar-year-skeleton"
    >
      <div className={BAR_CLASS_NAME}>
        <SkeletonPeriod label={toLabel(grid.label)} />
        <SkeletonPills />
      </div>
      {grid.halves.map((half) => (
        <Fragment key={half.place}>
          <div className={BAR_CLASS_NAME}>
            <SkeletonPeriod label={toLabel(half.label)} />
            <SkeletonPills />
          </div>
          {half.quarters.map((quarter) => (
            <Fragment key={quarter.place}>
              <div className={BAR_CLASS_NAME}>
                <SkeletonPeriod label={toLabel(quarter.label)} />
                <SkeletonPills />
              </div>
              <div className="grid min-h-40 flex-1 grid-cols-3 grid-rows-[minmax(0,1fr)] border-b last:border-b-0">
                {quarter.months.map((month) => (
                  <div
                    key={month}
                    className={MONTH_CELL_CLASS_NAME}
                    data-testid="layout-calendar-year-skeleton-month"
                  >
                    <SkeletonDate
                      className="flex shrink-0 justify-end"
                      isToday={today?.startsWith(month) ?? false}
                      label={toLabel(
                        new Date(`${month}-01`).toLocaleDateString("en-US", {
                          month: "long",
                          timeZone: "UTC",
                        }),
                      )}
                    />
                    <SkeletonPills />
                  </div>
                ))}
              </div>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
