import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import { toAttributeOptions } from "./use-attribute-options.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { QueryReadContext } from "../../query-results.types";
import type { UseAttributeOptionsResult } from "./use-attribute-options.types";

// 🧩 Hook

/**
 * Fills a catalog with the options asked for, keeping read failures.
 */
export function useAttributeOptions<TCatalog extends QueryCatalog>(
  /** What is listed, which the reads' keys start with. */
  noun: string,
  catalog: TCatalog,
  readOptions: (
    slug: string,
    read: QueryReadContext,
  ) => Promise<readonly QueryCatalogOption[]>,
): UseAttributeOptionsResult<TCatalog> {
  // 🪝 Hooks
  const client = useQueryClient();
  const [asked, setAsked] = useState<readonly string[]>([]);
  const { failures, loaded } = useQueries({
    combine: (reads) => toAttributeOptions(asked, reads),
    queries: asked.map((slug) => ({
      queryFn: async ({ signal }: QueryReadContext) =>
        readOptions(slug, { signal }),
      queryKey: [noun, "options", slug],
    })),
  });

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
      setAsked((last) =>
        last.includes(attribute) ? last : [...last, attribute],
      );

      // Asking again is how a failed read is retried.
      const queryKey = [noun, "options", attribute];
      if (client.getQueryState(queryKey)?.status === "error") {
        void client.refetchQueries({ exact: true, queryKey });
      }
    },
    [client, noun],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: filled, failures, loadOptions };
}
