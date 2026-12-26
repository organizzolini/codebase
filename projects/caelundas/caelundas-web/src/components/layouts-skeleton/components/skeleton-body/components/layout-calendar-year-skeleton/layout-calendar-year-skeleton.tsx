import { Skeleton } from "@codebase/presentation";

import { CELLS } from "../../../layout-calendar-skeleton/layout-calendar-skeleton.constants";
import { REDUCED_MOTION } from "../../../layout-skeleton/layout-skeleton.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The classes that lay out the stand-in.
 */
export interface LayoutCalendarYearSkeletonProperties {
  className?: string;
}

// 🧩 Component

/**
 * Draws four rows of three ruled months, each holding its name and event bars.
 */
export function LayoutCalendarYearSkeleton(
  properties: Readonly<LayoutCalendarYearSkeletonProperties>,
): ReactNode {
  const {
    className = `grid min-h-0 flex-1 grid-cols-3 grid-rows-4 border-t ${REDUCED_MOTION}`,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-year-skeleton"
    >
      {CELLS.slice(0, 12).map(({ bars, id }) => (
        <div
          key={id}
          className="flex min-w-0 flex-col gap-1 overflow-hidden border-e border-b p-1"
          data-testid="layout-calendar-year-skeleton-month"
        >
          <Skeleton className="h-6 w-16 shrink-0 self-end" />
          {bars.map(({ key, width }) => (
            <Skeleton
              key={key}
              className={`h-5 shrink-0 ${width}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
