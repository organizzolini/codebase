import { Skeleton } from "@codebase/presentation";

import { DAY_PILL_CLASS_NAME } from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day's or month's name, and whether it is the current one.
 */
export interface SkeletonDateProperties {
  className?: string;
  isToday?: boolean;
  /**
   * What the pill says; a block stands in for it when unknown.
   */
  label: string | undefined;
}

// 🧩 Component

/**
 * Draws the pill a calendar names a day or month in, or a block until it is known.
 */
export function SkeletonDate(
  properties: Readonly<SkeletonDateProperties>,
): ReactNode {
  const { className, isToday = false, label } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-date"
    >
      {label === undefined ? (
        <Skeleton className="h-6 w-14 max-w-full" />
      ) : (
        <span
          className={`${DAY_PILL_CLASS_NAME} ${isToday ? "bg-primary text-primary-foreground border-transparent" : ""}`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
