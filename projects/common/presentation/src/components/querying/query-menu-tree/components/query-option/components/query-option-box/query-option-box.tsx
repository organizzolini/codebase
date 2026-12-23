import { cn } from "cn";
import { Check, Minus } from "lucide-react";

import type { ReactNode } from "react";

// 🔖 Type

/** The state a box draws, and whether it is round. */
export interface QueryOptionBoxProperties {
  checked: "mixed" | boolean;
  className?: string | undefined;
  /** Draws the box dimmed, as not yet open to a pick. */
  disabled?: boolean | undefined;
  /** Draws a round radio, for a list picking one. */
  radio?: boolean | undefined;
}

// 🧩 Component

/**
 * Renders a row's box: a tick when checked, a dash when mixed, else empty.
 */
export function QueryOptionBox(
  properties: Readonly<QueryOptionBoxProperties>,
): ReactNode {
  const { checked, className, disabled = false, radio = false } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isFilled = checked !== false;
  const Tick = checked === "mixed" ? Minus : Check;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      aria-hidden="true"
      className={cn(
        "border-input flex size-4 shrink-0 items-center justify-center border",
        radio ? "rounded-full" : "rounded-sm",
        isFilled && "bg-primary text-primary-foreground",
        disabled && "opacity-50",
        className,
      )}
      data-disabled={disabled || undefined}
      data-state={toState(checked)}
      data-testid="query-option-check"
    >
      {isFilled ? <Tick className="size-3" /> : null}
    </span>
  );
}

// 🔏 Private Functions

/** What a box's state is named. */
function toState(checked: "mixed" | boolean): string {
  if (checked === "mixed") {
    return "indeterminate";
  }

  return checked ? "checked" : "unchecked";
}
