import { nameOf } from "../../../query-bar/query-bar.utilities";
import { QueryFailure } from "../query-failure/query-failure";

import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { QueryFailureDescription } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the GroupFilterFailures component.
 */
export interface GroupFilterFailuresProperties {
  /** What the groups are named by. */
  catalog: QueryCatalog;
  /** Given to each failure. */
  className?: string;
  /** Retitles a failure, or adds an action to it. */
  describeFailure?:
    | ((error: Error) => QueryFailureDescription | undefined)
    | undefined;
  /** From `useGroupFilters`. */
  failures: Readonly<Record<string, Error>>;
  /** Reads a group's options again. */
  onRetry: (group: string) => void;
}

// 🧩 Component

/**
 * Renders why each group's filters could not be read, with a retry.
 */
export function GroupFilterFailures(
  properties: Readonly<GroupFilterFailuresProperties>,
): ReactNode {
  const { catalog, className, describeFailure, failures, onRetry } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return Object.entries(failures).map(([group, error]) => {
    const described = describeFailure?.(error);

    return (
      <QueryFailure
        key={group}
        action={described?.action}
        className={className}
        error={error}
        onRetry={() => {
          onRetry(group);
        }}
        title={
          described?.title ??
          `The filters of ${nameOf(catalog.attributes, group)} could not be read`
        }
      />
    );
  });
}
