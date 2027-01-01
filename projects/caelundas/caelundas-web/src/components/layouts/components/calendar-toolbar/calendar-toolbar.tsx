import type { ReactNode } from "react";

// 🔖 Type

/**
 * The controls the toolbar holds.
 */
export interface CalendarToolbarProperties {
  className?: string;
  /**
   * Drawn on one line: the query bar, whose Filter strip holds the date range.
   */
  filters?: ReactNode;
  /**
   * Whether it follows the layout, by order alone: drawn elsewhere, it would lose the focus.
   */
  isLast?: boolean | undefined;
}

// 🧩 Component

/** Renders the toolbar's controls on one line, wrapping when cramped. */
export function CalendarToolbar(
  properties: Readonly<CalendarToolbarProperties>,
): ReactNode {
  const { filters, isLast = false } = properties;
  const { className = isLast ? "order-last" : undefined } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // A button presses down a pixel when it is clicked, which in a row of
  // buttons that change what is shown reads as a bounce; the buttons here stay
  // put, the way the menu buttons, which are exempt from it, already do.
  return (
    <div
      className={className}
      data-testid="calendar-toolbar"
    >
      <div
        className={`flex min-w-0 flex-wrap items-start gap-2 [&_[data-slot=button]]:active:translate-y-0! ${isLast ? "" : "p-2"}`}
        data-testid="calendar-toolbar-row"
      >
        {filters}
      </div>
    </div>
  );
}
