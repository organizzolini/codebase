import {
  useCallback,
  useMemo,
  useReducer,
  useRef as useReference,
} from "react";

import { reduceGroupFilters } from "./use-group-filters.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { UseGroupFiltersResult } from "./use-group-filters.types";

// 🧩 Hook

/**
 * Fills a catalog with the options asked for, keeping read failures.
 */
export function useGroupFilters<TCatalog extends QueryCatalog>(
  catalog: TCatalog,
  readOptions: (slug: string) => Promise<readonly QueryCatalogOption[]>,
): UseGroupFiltersResult<TCatalog> {
  // 🪝 Hooks
  const [{ failures, filters }, dispatch] = useReducer(reduceGroupFilters, {
    failures: {},
    filters: {},
  });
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
  const loadFilters = useCallback(
    (group: string): void => {
      if (asked.current.has(group)) return;

      asked.current.add(group);
      dispatch({ group });
      readOptions(group).then(
        (options) => {
          dispatch({ group, options });
        },
        (error: unknown) => {
          asked.current.delete(group);
          dispatch({ group, thrown: error });
        },
      );
    },
    [readOptions],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: filled, failures, loadFilters };
}
