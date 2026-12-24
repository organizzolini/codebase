import { Alert, AlertDescription, AlertTitle } from "../../../../ui/alert";
import { Button } from "../../../../ui/button";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the QueryFailure component.
 */
export interface QueryFailureProperties {
  /** What the reader can do about it, such as a link. */
  action?: ReactNode;
  className?: string | undefined;
  error: Error;
  onRetry?: (() => void) | undefined;
  /** What could not be read; a description without one leaves it undefined. */
  title?: string | undefined;
}

// 🧩 Component

/**
 * Renders why a read failed, with the application's action and a retry.
 */
export function QueryFailure(
  properties: Readonly<QueryFailureProperties>,
): ReactNode {
  const { action, className, error, onRetry, title } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-failure"
    >
      <Alert variant="destructive">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>
          <p>{error.message}</p>
          {action}
          {onRetry === undefined ? null : (
            <Button
              onClick={onRetry}
              size="sm"
              variant="outline"
            >
              Try again
            </Button>
          )}
        </AlertDescription>
      </Alert>
    </div>
  );
}
