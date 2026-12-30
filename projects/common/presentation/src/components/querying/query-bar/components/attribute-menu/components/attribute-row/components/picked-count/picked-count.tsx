import { cn } from "cn";

import type { AttributeRowModel } from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What is picked beneath a row, and the id describing it. */
export interface PickedCountProperties {
  beneath: AttributeRowModel["beneath"];
  className?: string | undefined;
  id?: string | undefined;
}

// 🧩 Component

/**
 * Renders how many are picked beneath a row as a number alone, which a screen reader hears as "2 picked".
 */
export function PickedCount(
  properties: Readonly<PickedCountProperties>,
): ReactNode {
  const { beneath, className, id } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (beneath === undefined) return null;

  // 🎨 Markup
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground min-w-5 shrink-0 rounded-full px-1.5 text-center text-xs font-medium tabular-nums",
        className,
      )}
      data-testid="picked-count"
      id={id}
    >
      {beneath}
      {beneath === "Set" ? null : <span className="sr-only"> picked</span>}
    </span>
  );
}
