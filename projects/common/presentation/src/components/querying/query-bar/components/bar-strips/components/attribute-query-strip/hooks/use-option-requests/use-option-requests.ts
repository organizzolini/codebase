import { useRef as useReference } from "react";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";

import type {
  UseOptionRequestsOptions,
  UseOptionRequestsResult,
} from "./use-option-requests.types";

// 🧩 Hook

/**
 * Asks once for each attribute's values, and again once it failed.
 */
export function useOptionRequests(
  options: Readonly<UseOptionRequestsOptions>,
): UseOptionRequestsResult {
  const { failedAttributes, onLoadOptions, unloaded } = options;

  // 🪝 Hooks
  const { noteFailures } = useQueryCatalog();
  const requested = useReference(new Set<string>());
  const lastFailed = useReference<readonly string[]>([]);

  // 🏗 Setup
  // An attribute whose options arrived is answered; one still without may be asked again.
  for (const slug of requested.current) {
    if (!unloaded.has(slug)) requested.current.delete(slug);
  }

  noteFailures(requested.current, lastFailed.current, failedAttributes);
  lastFailed.current = failedAttributes;

  // 💪 Handlers
  // Once per attribute: asking again while the first answer is awaited helps no one.
  const load = (slug: string): void => {
    // Only an attribute of the catalog's, still without options, is asked for.
    if (unloaded.has(slug) && !requested.current.has(slug)) {
      requested.current.add(slug);
      onLoadOptions?.(slug);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { load };
}
