import { Spinner } from "@codebase/presentation";

import { QueryFailure } from "../../../query-failure/query-failure";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelStatus component.
 */
export interface LevelStatusProperties {
  className?: string;
  /** Why the level could not be read. */
  error?: Error | undefined;
  /** Asks a failed level again. */
  onRetry: () => void;
  /** Rows on the pages before this one. */
  skipped?: number;
  /** Absent until the level has been read. */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders why a level draws no rows: it failed, is loading or holds none.
 */
export function LevelStatus(
  properties: Readonly<LevelStatusProperties>,
): ReactNode {
  const {
    className = "contents",
    error,
    onRetry,
    skipped = 0,
    total,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const state =
    total === undefined ? (
      <Spinner aria-label="Loading" />
    ) : (
      <p className="text-muted-foreground text-sm">No results</p>
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // Nothing to say once the level holds rows.
  if (error === undefined && total !== undefined && total > skipped) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="level-status"
    >
      {error === undefined ? (
        state
      ) : (
        <QueryFailure
          error={error}
          onRetry={onRetry}
        />
      )}
    </div>
  );
}
