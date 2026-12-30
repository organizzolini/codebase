import { readQuery } from "@codebase/presentation";

import { AttributesDocument } from "../../graphql/generated/operations";

import { toQueryCatalog } from "./components/numbers-query-bar/numbers-catalog.utilities";
import {
  COUNT_SORT,
  DEFAULT_LAYOUT,
  LAYOUTS,
  queryApi,
} from "./numbers-page.constants";

import type { ApiAttributes, NumbersCatalog } from "./numbers-page.types";
import type { CatalogQueryOptions, QueryState } from "@codebase/presentation";

// 🌎 Public Functions

/** How the query bar's catalog is read, which the client asks for once. */
export function toCatalogOptions(): CatalogQueryOptions<
  ApiAttributes,
  NumbersCatalog
> {
  return {
    queryFn: async ({ signal }) => {
      const { attributes } = await queryApi(AttributesDocument, {}, { signal });

      return attributes;
    },
    queryKey: ["attributes"],
    select: toQueryCatalog,
  };
}

/**
 * Reads the query out of a link's search, with one count sort and one sort of
 * the numbers at most, the latest of each.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): QueryState {
  const state = readQuery(search, {
    layout: DEFAULT_LAYOUT,
    layouts: LAYOUTS.map(({ slug }) => slug),
  });

  return state.sorting === undefined
    ? state
    : { ...state, sorting: { levels: latestSortLevels(state.sorting.levels) } };
}

// 🔏 Private Functions

/** The sort levels the API takes: only the latest chosen count level and field level. */
function latestSortLevels<TLevel extends { field: string }>(
  levels: readonly TLevel[],
): TLevel[] {
  const lastCount = levels.findLastIndex(({ field }) => field === COUNT_SORT);
  const lastField = levels.findLastIndex(({ field }) => field !== COUNT_SORT);

  return levels.filter(
    (_level, index) => index === lastCount || index === lastField,
  );
}
