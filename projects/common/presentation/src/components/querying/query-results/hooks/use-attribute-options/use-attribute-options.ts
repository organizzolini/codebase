import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import { toError } from "../../query-results.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { QueryReadContext } from "../../query-results.types";
import type {
  AttributeOptionsRead,
  UseAttributeOptionsResult,
} from "./use-attribute-options.types";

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

// 🔏 Private Functions

/** The options and failures of the attributes asked, by their slugs. */
function toAttributeOptions(
  asked: readonly string[],
  reads: readonly Readonly<AttributeOptionsRead>[],
): {
  failures: Readonly<Record<string, Error>>;
  loaded: Readonly<Record<string, readonly QueryCatalogOption[]>>;
} {
  const failures: Record<string, Error> = {};
  const loaded: Record<string, readonly QueryCatalogOption[]> = {};

  // A loop rather than callbacks keeps the call stacks shallow.
  for (const [index, attribute] of asked.entries()) {
    const { data, error } = reads[index] ?? {};

    if (data !== undefined) loaded[attribute] = data;
    else if (error) failures[attribute] = toError(error);
  }

  return { failures, loaded };
}
