import { Skeleton } from "@codebase/presentation";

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
  label: ReactNode;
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
        <div
          className={`inline-flex h-6 items-center rounded-md border px-1.5 text-xs font-medium whitespace-nowrap max-md:px-1 max-[22rem]:px-0 ${isToday ? "bg-primary text-primary-foreground border-transparent" : "bg-background"}`}
        >
          {label}
        </div>
      )}
    </div>
  );
}
