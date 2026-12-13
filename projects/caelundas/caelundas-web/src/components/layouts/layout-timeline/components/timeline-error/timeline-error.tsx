import type { ReactNode } from "react";

// 🔖 Type

/**
 * The error of the last read that failed, none when every read answered.
 */
export interface TimelineErrorProperties {
  error: Error | null;
}

// 🧩 Component

/**
 * Renders a notice over the rows still drawn that a page of groups or events could not be read.
 */
export function TimelineError(
  properties: Readonly<TimelineErrorProperties>,
): ReactNode {
  const { error } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (error === null) {
    return null;
  }

  // 🎨 Markup
  return (
    <p
      className="text-destructive px-2 text-xs"
      data-testid="timeline-error"
      role="alert"
    >
      {`Some of the timeline could not be loaded: ${error.message}`}
    </p>
  );
}
