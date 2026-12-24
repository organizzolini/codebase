import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The error, and the retry that a broken link lacks.
 */
export interface LayoutErrorProperties {
  className?: string;
  error: unknown;
  onRetry?: (() => void) | undefined;
}

// 🧩 Component

/**
 * Renders a failed load, with a retry, or a link that cannot be read; either leads back to the calendar.
 */
export function LayoutError(
  properties: Readonly<LayoutErrorProperties>,
): ReactNode {
  const { className, error, onRetry } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-error"
      role="alert"
    >
      <Empty className="h-dvh">
        <EmptyHeader>
          <EmptyTitle>
            {onRetry === undefined
              ? "This link could not be read"
              : "The events could not be loaded"}
          </EmptyTitle>
          <EmptyDescription className="whitespace-pre-wrap">
            {error instanceof Error ? error.message : String(error)}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {onRetry === undefined ? null : (
            <Button onClick={onRetry}>Retry</Button>
          )}
          {/* A whole load, so the calendar opens as a first visit does. */}
          <a
            className="underline"
            href="/"
          >
            Open the calendar
          </a>
        </EmptyContent>
      </Empty>
    </div>
  );
}
