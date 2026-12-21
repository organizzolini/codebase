import { Link } from "@tanstack/react-router";

import { Alert, AlertDescription, AlertTitle } from "@codebase/presentation";

import { ApiError, DEFAULT_LAYOUT } from "../../numbers-page.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the QueryFailure component.
 */
export interface QueryFailureProperties {
  className?: string;
  error: Error;
}

// 🧩 Component

/**
 * Renders why a read failed; a slug the API does not know offers the way back to the defaults.
 */
export function QueryFailure(
  properties: Readonly<QueryFailureProperties>,
): ReactNode {
  const { className, error } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isStale = error instanceof ApiError && error.code === "NOT_FOUND";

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
        <AlertTitle>
          {isStale ? "Not found" : "The numbers could not be read"}
        </AlertTitle>
        <AlertDescription>
          <p>{error.message}</p>
          {isStale ? (
            <Link
              search={{ display: [], layout: DEFAULT_LAYOUT }}
              to="/"
            >
              Back to the defaults
            </Link>
          ) : null}
        </AlertDescription>
      </Alert>
    </div>
  );
}
