import { Spinner } from "../../../../../../ui/spinner";
import { QueryFailure } from "../../../query-failure/query-failure";

import type { QueryResultsShared } from "../../../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelStatus component.
 */
export interface LevelStatusProperties {
  className?: string;
  describeFailure?: QueryResultsShared<never>["describeFailure"];
  /** Why the level could not be read. */
  error?: Error | undefined;
  /** What is listed, in the plural. */
  noun: string;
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
    describeFailure,
    error,
    noun,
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
  const described = error === undefined ? undefined : describeFailure?.(error);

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
          action={described?.action}
          error={error}
          onRetry={onRetry}
          title={described?.title ?? `The ${noun} could not be read`}
        />
      )}
    </div>
  );
}
