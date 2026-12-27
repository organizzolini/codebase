import { QueryFailure } from "../query-failure/query-failure";

import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { QueryFailureDescription } from "../../query-results.types";
import type { ReactNode } from "react";
import { useQueryCatalog } from "../../../query-bar/hooks/use-query-catalog/use-query-catalog";

// 🔖 Type

/**
 * Properties for the OptionFailures component.
 */
export interface OptionFailuresProperties {
  /** What the attributes are named by. */
  catalog: QueryCatalog;
  /** Given to each failure. */
  className?: string;
  /** Retitles a failure, or adds an action to it. */
  describeFailure?:
    | ((error: Error) => QueryFailureDescription | undefined)
    | undefined;
  /** From `useAttributeOptions`. */
  failures: Readonly<Record<string, Error>>;
  /** Reads an attribute's options again. */
  onRetry: (attribute: string) => void;
}

// 🧩 Component

/**
 * Renders why each attribute's options could not be read, with a retry.
 */
export function OptionFailures(
  properties: Readonly<OptionFailuresProperties>,
): ReactNode {
  const { catalog, className, describeFailure, failures, onRetry } = properties;

  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return Object.entries(failures).map(([attribute, error]) => {
    const described = describeFailure?.(error);

    return (
      <QueryFailure
        key={attribute}
        action={described?.action}
        className={className}
        error={error}
        onRetry={() => {
          onRetry(attribute);
        }}
        title={
          described?.title ??
          `The filters of ${nameOf(catalog.attributes, attribute)} could not be read`
        }
      />
    );
  });
}
