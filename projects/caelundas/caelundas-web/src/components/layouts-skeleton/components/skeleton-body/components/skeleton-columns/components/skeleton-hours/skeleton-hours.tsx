import { Skeleton } from "@codebase/presentation";

import { ALL_DAY_GUTTER_CLASS_NAME } from "../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.constants";
import {
  DAY_SLOTS,
  HOUR_REM,
  HOURS,
  OPENING_HOUR,
} from "../../skeleton-columns.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days whose hours are ruled, one column each.
 */
export interface SkeletonHoursProperties {
  className?: string;
  days: readonly string[];
}

// 🧩 Component

/**
 * Rules each day's hours beside their labels, with events to come down them.
 */
export function SkeletonHours(
  properties: Readonly<SkeletonHoursProperties>,
): ReactNode {
  const { className = "flex min-h-0 flex-1 overflow-hidden", days } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup
  const columns = {
    gridTemplateColumns: `repeat(${String(days.length)}, minmax(0, 1fr))`,
  };
  const hours = HOURS.map(({ hour, label }) => ({
    // A grid that scrolls with the page opens on midnight instead.
    className: hour < OPENING_HOUR ? "md:in-data-contained:hidden" : "",
    hour,
    label,
  }));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-hours"
    >
      <div className={`${ALL_DAY_GUTTER_CLASS_NAME} text-xs md:pt-3`}>
        {hours.map(({ className: hourClassName, hour, label }) => (
          <div
            key={hour}
            className={`relative shrink-0 ${hourClassName}`}
            style={{ height: `${String(HOUR_REM)}rem` }}
          >
            {hour === 0 ? null : (
              <span className="bg-background text-foreground absolute end-2.5 -top-2 rounded-md border px-2 py-0.5">
                {label}
              </span>
            )}
          </div>
        ))}
      </div>
      <div
        className="grid min-w-0 flex-1 md:pt-3"
        style={columns}
      >
        {days.map((day, column) => (
          <div
            key={day}
            className="border-e last:border-e-0"
            data-testid="skeleton-column"
          >
            {hours.map(({ className: hourClassName, hour }) => (
              <div
                key={hour}
                className={`relative border-b ${hourClassName}`}
                style={{ height: `${String(HOUR_REM)}rem` }}
              >
                {DAY_SLOTS[column % DAY_SLOTS.length]
                  ?.filter(({ start }) => start === hour)
                  .map((slot) => (
                    <Skeleton
                      key={slot.start}
                      className="absolute inset-x-1 top-0 z-10"
                      style={{
                        height: `${String(slot.hours * HOUR_REM)}rem`,
                      }}
                    />
                  ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
