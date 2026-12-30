import { readQuery } from "@codebase/presentation";

import { AttributesDocument } from "../../graphql/generated/operations";

import {
  COUNT_SORT,
  DEFAULT_LAYOUT,
  LAYOUTS,
  queryApi,
} from "./numbers-page.constants";

import type { ApiAttributes } from "./numbers-page.types";
import type { QueryState } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** Every attribute, limit and metric, which the client asks for once. */
export async function readAttributes(
  queryClient: QueryClient,
): Promise<ApiAttributes> {
  const { attributes } = await queryClient.query({
    queryFn: async ({ signal }) => queryApi(AttributesDocument, {}, { signal }),
    queryKey: ["attributes"],
  });

  return attributes;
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
    : { ...state, sorting: { facets: latestSortFacets(state.sorting.facets) } };
}

// 🔏 Private Functions

/** The sort facets the API takes: only the latest chosen count facet and field facet. */
function latestSortFacets<TFacet extends { field: string }>(
  facets: readonly TFacet[],
): TFacet[] {
  const lastCount = facets.findLastIndex(({ field }) => field === COUNT_SORT);
  const lastField = facets.findLastIndex(({ field }) => field !== COUNT_SORT);

  return facets.filter(
    (_facet, index) => index === lastCount || index === lastField,
  );
}
