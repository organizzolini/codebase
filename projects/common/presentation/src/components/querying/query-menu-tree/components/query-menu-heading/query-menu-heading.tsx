import { cn } from "cn";

import type { ReactNode } from "react";

// 🔖 Type

/** The row a heading is drawn above. */
export interface QueryMenuHeadingProperties {
  className?: string | undefined;
  /** How far a tree nests the row, for its indent. */
  depth?: number | undefined;
  row: { heading?: string | undefined };
}

// 🧩 Component

/**
 * Renders the heading of the section a row starts, if it starts one.
 */
export function QueryMenuHeading(
  properties: Readonly<QueryMenuHeadingProperties>,
): ReactNode {
  const { className = "px-2 pt-2 pb-1", depth = 0, row } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (row.heading === undefined) return null;

  // 🎨 Markup
  return (
    <div
      className={cn("text-muted-foreground text-xs font-medium", className)}
      data-testid="query-menu-heading"
      role="presentation"
      style={
        depth === 0
          ? undefined
          : { paddingInlineStart: `${depth * 1.25 + 0.5}rem` }
      }
    >
      {row.heading}
    </div>
  );
}
