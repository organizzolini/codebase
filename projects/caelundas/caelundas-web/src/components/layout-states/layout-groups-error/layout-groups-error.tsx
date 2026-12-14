import type { ReactNode } from "react";

// 🔖 Type

/**
 * The error of the last failed read, none when every read answered.
 */
export interface LayoutGroupsErrorProperties {
  className?: string;
  error: Error | null;
  /**
   * What the layout is called in the notice.
   */
  subject: string;
}

// 🧩 Component

/**
 * Renders a notice over what is still drawn that a page of groups or events could not be read.
 */
export function LayoutGroupsError(
  properties: Readonly<LayoutGroupsErrorProperties>,
): ReactNode {
  const { className, error, subject } = properties;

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
    <div
      className={className}
      data-testid="layout-groups-error"
    >
      <p
        className="text-destructive px-2 text-xs"
        role="alert"
      >
        {`Some of the ${subject} could not be loaded: ${error.message}`}
      </p>
    </div>
  );
}
