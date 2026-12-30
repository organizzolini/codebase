import { Skeleton } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The period a bar spans.
 */
export interface SkeletonPeriodProperties {
  className?: string;
  /**
   * The period's name; a block stands in for it when unknown.
   */
  label: string | undefined;
}

// 🧩 Component

/**
 * Names the period a bar spans, as the bar's button writes it, or draws a block until it is known.
 */
export function SkeletonPeriod(
  properties: Readonly<SkeletonPeriodProperties>,
): ReactNode {
  const { className = "w-24 shrink-0", label } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-period"
    >
      {label === undefined ? (
        <Skeleton className="h-6 w-full" />
      ) : (
        <span className="bg-background flex min-h-6 w-full items-center justify-center rounded-md border px-1.5 text-center text-xs font-medium">
          {label}
        </span>
      )}
    </div>
  );
}
