import { useCallback, useMemo, useRef as useReference, useState } from "react";

import { toError } from "../../numbers-page.utilities";

import { readGroupFilters } from "./use-group-filters.utilities";

import type { UseGroupFiltersResult } from "./use-group-filters.types";
import type { QueryCatalog, QueryCatalogOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Fills a catalog with the filters asked for, keeping read failures.
 */
export function useGroupFilters<TCatalog extends QueryCatalog>(
  catalog: TCatalog,
): UseGroupFiltersResult<TCatalog> {
  // 🪝 Hooks
  const [filters, setFilters] = useState<
    Record<string, readonly QueryCatalogOption[]>
  >({});
  const [failures, setFailures] = useState<Record<string, Error>>({});
  // Groups read or being read; a failed group leaves it, so asking again retries.
  const asked = useReference(new Set<string>());

  // 🏗 Setup
  const filled = useMemo(
    () => ({
      ...catalog,
      attributes: catalog.attributes.map((attribute) => {
        const options = filters[attribute.slug];

        return attribute.discrete === undefined || options === undefined
          ? attribute
          : { ...attribute, discrete: { options } };
      }),
    }),
    [catalog, filters],
  );

  // 💪 Handlers
  const loadFilters = useCallback((group: string): void => {
    if (asked.current.has(group)) return;

    asked.current.add(group);
    setFailures(({ [group]: _cleared, ...rest }) => rest);
    readGroupFilters(group).then(
      (loaded) => {
        setFilters((current) => ({ ...current, [group]: loaded }));
      },
      (error: unknown) => {
        asked.current.delete(group);
        setFailures((current) => ({
          ...current,
          [group]: toError(error),
        }));
      },
    );
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: filled, failures, loadFilters };
}
