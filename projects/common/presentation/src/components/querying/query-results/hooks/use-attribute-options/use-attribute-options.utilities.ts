import { toError } from "../../query-results.utilities";

import type { QueryCatalogOption } from "../../../query-bar/query-bar.types";
import type { AttributeOptionsRead } from "./use-attribute-options.types";

// 🌎 Public Functions

/** The options and failures of the attributes asked, by their slugs. */
export function toAttributeOptions(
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

// 🔏 Private Functions
