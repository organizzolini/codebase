import { cn } from "cn";

import type { AttributeRowModel } from "../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The row a heading is drawn above. */
export interface ValueHeadingProperties {
  className?: string | undefined;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders the heading of the section a value starts, if it starts one.
 */
export function ValueHeading(
  properties: Readonly<ValueHeadingProperties>,
): ReactNode {
  const { className = "px-2 pt-2 pb-1", row } = properties;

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
      data-testid="value-heading"
      role="presentation"
    >
      {row.heading}
    </div>
  );
}
