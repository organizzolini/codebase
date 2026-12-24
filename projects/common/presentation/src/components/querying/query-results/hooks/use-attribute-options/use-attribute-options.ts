import {
  useCallback,
  useMemo,
  useReducer,
  useRef as useReference,
} from "react";

import { reduceAttributeOptions } from "./use-attribute-options.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { UseAttributeOptionsResult } from "./use-attribute-options.types";

// 🧩 Hook

/**
 * Fills a catalog with the options asked for, keeping read failures.
 */
export function useAttributeOptions<TCatalog extends QueryCatalog>(
  catalog: TCatalog,
  readOptions: (slug: string) => Promise<readonly QueryCatalogOption[]>,
): UseAttributeOptionsResult<TCatalog> {
  // 🪝 Hooks
  const [{ failures, loaded }, dispatch] = useReducer(reduceAttributeOptions, {
    failures: {},
    loaded: {},
  });
  // Attributes read or being read; a failed one leaves it, so asking again retries.
  const asked = useReference(new Set<string>());

  // 🏗 Setup
  const filled = useMemo(
    () => ({
      ...catalog,
      attributes: catalog.attributes.map((attribute) => {
        const options = loaded[attribute.slug];

        return attribute.discrete === undefined || options === undefined
          ? attribute
          : { ...attribute, discrete: { options } };
      }),
    }),
    [catalog, loaded],
  );

  // 💪 Handlers
  const loadOptions = useCallback(
    (attribute: string): void => {
      if (asked.current.has(attribute)) return;

      asked.current.add(attribute);
      dispatch({ attribute });
      readOptions(attribute).then(
        (options) => {
          dispatch({ attribute, options });
        },
        (error: unknown) => {
          asked.current.delete(attribute);
          dispatch({ attribute, thrown: error });
        },
      );
    },
    [readOptions],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: filled, failures, loadOptions };
}
