import { createElement } from "react";

import { ApiError, readQuery, toQueryInput } from "@codebase/presentation";

import {
  AttributesDocument,
  LevelDocument,
  NumbersDocument,
} from "../../graphql/generated/operations";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  COUNT_SORT,
  DEFAULT_LAYOUT,
  LAYOUTS,
  queryApi,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiAttributes,
  NumberRow,
  NumbersCatalogView,
} from "./numbers-page.types";
import type {
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** A slug the API does not know offers the way back to the defaults. */
export function describeFailure(
  error: Error,
): QueryFailureDescription | undefined {
  return error instanceof ApiError && error.code === "NOT_FOUND"
    ? { action: createElement(DefaultsLink), title: "Not found" }
    : undefined;
}

/** A card's fields, in the selection's order when there is one. */
export function orderFields<TField extends { slug: string }>(
  fields: readonly TField[],
  slugs: readonly string[] | undefined,
): readonly TField[] {
  return slugs === undefined
    ? fields
    : fields.toSorted(
        (left, right) => slugs.indexOf(left.slug) - slugs.indexOf(right.slug),
      );
}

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

/** One page of the headings at a path, with the metrics selected. */
export async function readLevel(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { numbers } = await queryApi(
    LevelDocument,
    {
      metrics: [...(query.selecting?.metrics ?? [])],
      query: toApiQuery(views, query, path),
    },
    read,
  );

  // Null only at the last level of a grouping, where no headings are read.
  return {
    headings: numbers.groups?.headings ?? [],
    total: numbers.groups?.pageInfo.total ?? 0,
  };
}

/** One page of the numbers at a path. */
export async function readRows(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<NumberRow>> {
  const { numbers } = await queryApi(
    NumbersDocument,
    { query: toApiQuery(views, query, path) },
    read,
  );

  // Null only above the last level of a grouping, where no rows are read.
  return { rows: numbers.numbers ?? [], total: numbers.pageInfo.total };
}

/**
 * The API's query for one heading's page: the state without layout or display,
 * what its view sets resolved, and the path.
 */
export function toApiQuery(
  views: readonly NumbersCatalogView[],
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(resolveView(views, state));

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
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

/** The link's query with what its view sets where it names nothing, and no view. */
function resolveView(
  views: readonly NumbersCatalogView[],
  { viewing, ...query }: QueryState,
): QueryState {
  const view = views.find(({ slug }) => slug === viewing?.view);

  return view === undefined
    ? query
    : {
        ...query,
        grouping: query.grouping ?? { levels: view.grouping },
        selecting: query.selecting ?? view.selecting ?? undefined,
        sorting: query.sorting ?? view.sorting,
      };
}
