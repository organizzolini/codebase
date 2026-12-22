import { useCallback, useMemo, useRef as useReference, useState } from "react";

import { readGroupFilters, toError } from "../../numbers-page.utilities";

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
      groups: catalog.groups.map((group) => {
        const loaded = filters[group.slug];

        return loaded === undefined ? group : { ...group, filters: loaded };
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
