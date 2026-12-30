import { QueryFailure } from "../../../query-failure/query-failure";

import type { QueryResultsShared } from "../../../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the FacetStatus component.
 */
export interface FacetStatusProperties {
  className?: string;
  describeFailure?: QueryResultsShared<never>["describeFailure"];
  /** Why the facet could not be read. */
  error?: Error | undefined;
  /** What is listed, in the plural. */
  noun: string;
  /** Asks a failed facet again. */
  onRetry: () => void;
  /** Rows on the pages before this one. */
  skipped?: number;
  /** Absent while the facet has no answer. */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders why a facet draws no rows: it failed or holds none.
 */
export function FacetStatus(
  properties: Readonly<FacetStatusProperties>,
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
  const described = error === undefined ? undefined : describeFailure?.(error);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // Nothing to say of a facet not yet read, or one that holds rows.
  if (error === undefined && (total === undefined || total > skipped)) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="facet-status"
    >
      {error === undefined ? (
        <p className="text-muted-foreground text-sm">No results</p>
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
