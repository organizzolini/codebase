import type { UseToolbarStickyResult } from "./hooks/use-layout-toolbar/hooks/use-toolbar-sticky/use-toolbar-sticky.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The controls the toolbar holds.
 */
export interface CalendarToolbarProperties {
  className?: string;
  /**
   * Narrows the row for a phone.
   */
  compact?: boolean | undefined;
  /**
   * Drawn on one line: the query bar, whose Filter strip holds the date range.
   */
  filters?: ReactNode;
  /**
   * Pinning reference and inline styles supplied on a compact viewport.
   */
  sticky?: undefined | UseToolbarStickyResult;
}

// 🧩 Component

/** Renders the toolbar's controls on one line, wrapping when cramped. */
export function CalendarToolbar(
  properties: Readonly<CalendarToolbarProperties>,
): ReactNode {
  const { className, filters, sticky } = properties;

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
      ref={sticky?.reference}
      className={className}
      data-testid="calendar-toolbar"
      style={sticky?.style}
    >
      <div
        className="flex min-w-0 flex-wrap items-start gap-2 px-2 py-2 [&_[data-slot=button]]:active:translate-y-0!"
        data-testid="calendar-toolbar-row"
      >
        {filters}
      </div>
    </div>
  );
}
