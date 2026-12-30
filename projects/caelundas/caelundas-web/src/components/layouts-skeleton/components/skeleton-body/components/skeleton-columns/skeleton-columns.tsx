import { useMemo } from "react";

import {
  addCalendarDays,
  getVisibleDays,
  toDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useEventFormat } from "../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { ALL_DAY_GUTTER_CLASS_NAME } from "../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.constants";
import { useAllDay } from "../../../../../layouts/components/layout-calendar/components/calendar-all-day/hooks/use-all-day/use-all-day";
import { PENDING_GROUPS_CLASS_NAME } from "../../../layout-group-placeholder/layout-group-placeholder.constants";
import { SkeletonPills } from "../../../skeleton-pills/skeleton-pills";
import { SkeletonDate } from "../skeleton-date/skeleton-date";
import { SkeletonPeriod } from "../skeleton-period/skeleton-period";

import { SkeletonHours } from "./components/skeleton-hours/skeleton-hours";
import {
  ALL_DAY_ROW_CLASS_NAME,
  COLUMN_COUNTS,
} from "./skeleton-columns.constants";

import type { SkeletonDays } from "../../../../layouts-skeleton.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days that stand side by side: a week's, or one.
 */
export interface SkeletonColumnsProperties {
  className?: string;
  days: SkeletonDays;
  layout: keyof typeof COLUMN_COUNTS;
}

// 🧩 Component

/**
 * Draws a named column for each day under its all-day pills, with events down ruled hours beside their labels.
 */
export function SkeletonColumns(
  properties: Readonly<SkeletonColumnsProperties>,
): ReactNode {
  const {
    days: { anchor, today },
    layout,
  } = properties;
  const isWeek = layout === "calendar-week";
  const {
    className = `flex min-h-0 flex-1 flex-col overflow-hidden border-t ${isWeek ? "[--ec-gutter-width:6rem] *:max-md:min-w-[48rem]" : ""}`,
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useEventFormat();
  const { formatAllDayLabel, formatAllWeekLabel } = useAllDay();
  const days = useMemo(() => {
    const [first] = toDays(getVisibleDays(layout, anchor));

    return Array.from({ length: COLUMN_COUNTS[layout] }, (_, index) =>
      addCalendarDays(first, index),
    );
  }, [anchor, layout]);

  // 🏗 Setup
  const toLabel = (label: string | undefined): string | undefined =>
    today === undefined ? undefined : label;
  const columns = {
    gridTemplateColumns: `repeat(${String(days.length)}, minmax(0, 1fr))`,
  };
  const gutter = `${ALL_DAY_GUTTER_CLASS_NAME} py-1.5`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-columns"
    >
      <div className="flex shrink-0 border-b">
        <div className={ALL_DAY_GUTTER_CLASS_NAME} />
        <div
          className="grid min-w-0 flex-1"
          style={columns}
        >
          {days.map((day) => (
            <SkeletonDate
              key={day}
              className={day === today ? "text-primary flex p-1" : "flex p-1"}
              label={toLabel(
                formatDayHeading(new Date(`${day}T12:00:00.000Z`), "UTC"),
              )}
            />
          ))}
        </div>
      </div>
      {isWeek ? (
        <div className={ALL_DAY_ROW_CLASS_NAME}>
          <SkeletonPeriod
            className={gutter}
            label={toLabel(formatAllWeekLabel(days))}
          />
          <SkeletonPills
            className={`${PENDING_GROUPS_CLASS_NAME} flex-1 content-start p-1`}
          />
        </div>
      ) : null}
      <div className={ALL_DAY_ROW_CLASS_NAME}>
        <SkeletonPeriod
          className={gutter}
          label={toLabel(formatAllDayLabel(days))}
        />
        <div
          className="grid min-w-0 flex-1"
          style={columns}
        >
          {days.map((day) => (
            <SkeletonPills
              key={day}
              className={`${PENDING_GROUPS_CLASS_NAME} content-start border-e p-1 last:border-e-transparent`}
            />
          ))}
        </div>
      </div>
      <SkeletonHours days={days} />
    </div>
  );
}
