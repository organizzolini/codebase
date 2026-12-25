import { useRouter } from "@tanstack/react-router";

import { ApiError, QueryFailure } from "@codebase/presentation";

import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties RouteFailure accepts.
 */
export interface RouteFailureProperties extends Pick<
  ErrorComponentProps,
  "error"
> {
  className?: string;
}

// 🧩 Component

/**
 * What a page shows when it cannot be read, with a way to ask again. Only an `ApiError` is worded for a reader.
 */
export function RouteFailure(
  properties: Readonly<RouteFailureProperties>,
): ReactNode {
  const { className, error } = properties;

  // 🪝 Hooks
  const { invalidate } = useRouter();

  // 🏗 Setup
  const shown =
    error instanceof ApiError
      ? error
      : new Error("Something went wrong. Try again in a moment.");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="route-failure"
    >
      {/* On a phone the sidebar's button is fixed over the top of the page */}
      <QueryFailure
        className="max-md:pt-10"
        error={shown}
        onRetry={() => {
          void invalidate();
        }}
      />
    </div>
  );
}
