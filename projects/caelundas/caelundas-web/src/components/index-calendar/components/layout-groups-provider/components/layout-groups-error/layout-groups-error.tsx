import { Button } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The error of the last failed read, none when every read answered.
 */
export interface LayoutGroupsErrorProperties {
  className?: string;
  error: Error | null;
  /**
   * Reads again what failed; the notice offers a Retry only when given.
   */
  onRetry?: (() => void) | undefined;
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
  const { className, error, onRetry, subject } = properties;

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
      <div className="flex items-center gap-2 px-2">
        <p
          className="text-destructive text-xs"
          role="alert"
        >
          {`Some of the ${subject} could not be loaded: ${error.message}`}
        </p>
        {onRetry === undefined ? null : (
          <Button
            onClick={onRetry}
            size="sm"
            variant="outline"
          >
            Retry
          </Button>
        )}
      </div>
    </div>
  );
}
