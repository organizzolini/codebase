import { print } from "graphql";
import { createElement } from "react";
import { z } from "zod";

import { readQuery, toQueryInput } from "@codebase/presentation";

import {
  LevelDocument,
  LimitsDocument,
  NumbersDocument,
} from "../../graphql/generated/operations";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  ApiError,
  COUNT_SORT,
  DEFAULT_ENUMERRANS_API_URL,
  DEFAULT_LAYOUT,
  FILTER_PAGE_SIZE,
  LAYOUTS,
  MAX_FILTER_PAGES,
  responseSchema,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type { NumberRow } from "./numbers-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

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

/**
 * Posts a typed document to the API, returning its data or throwing the first
 * error it answers with.
 */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_ENUMERRANS_API_URL)
    .parse(environment["VITE_ENUMERRANS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new ApiError(body.errors[0].message, body.errors[0].extensions?.code);
  }

  const result = z
    .custom<TResult>((data) => typeof data === "object" && data !== null)
    .safeParse(body.data);

  if (!result.success) {
    throw new ApiError("The API answered without data.", undefined);
  }

  return result.data;
}

/**
 * Every filter of a group, read a page at a time from the API's level of that
 * group until the total is reached.
 */
export async function readFilterOptions(
  group: string,
): Promise<QueryCatalogOption[]> {
  const filters: QueryCatalogOption[] = [];
  let page = 1;
  let total: number;

  do {
    const { level } = await queryApi(LevelDocument, {
      query: {
        grouping: { levels: [group] },
        pagination: { page, size: FILTER_PAGE_SIZE },
      },
    });

    filters.push(
      ...level.headings.map((heading) => ({
        name: heading.name,
        note: heading.note ?? undefined,
        slug: toFilterSlug(group, heading.filter),
      })),
    );
    total = level.pageInfo.total;
    page += 1;
  } while (filters.length < total && page <= MAX_FILTER_PAGES);

  if (filters.length < total) {
    throw new Error(`The group ${group} holds more filters than can be read.`);
  }

  return filters;
}

/** One page of the headings at a path, with the metrics selected. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
): Promise<QueryLevelAnswer> {
  const { level } = await queryApi(LevelDocument, {
    metrics: [...(query.selecting?.metrics ?? [])],
    query: toApiQuery(query, path),
  });

  return { headings: level.headings, total: level.pageInfo.total };
}

/** The most the API takes in one query, or none it can tell of. */
export async function readLimits(): Promise<QueryCatalog["limits"]> {
  try {
    const { catalog } = await queryApi(LimitsDocument, {});

    return catalog.limits;
  } catch {
    // An API that lists no limits still serves the page, uncapped.
    return undefined;
  }
}

/** One page of the numbers at a path. */
export async function readRows(
  query: QueryState,
  path: readonly string[],
): Promise<QueryRowsAnswer<NumberRow>> {
  const { numbers } = await queryApi(NumbersDocument, {
    query: toApiQuery(query, path),
  });

  return { rows: numbers.numbers, total: numbers.pageInfo.total };
}

/**
 * The API's query for one heading's page: the state without its layout, display
 * and metrics, and the heading's path.
 */
export function toApiQuery(
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(state);

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}

/**
 * The filter's slug from its `group/slug` reference, throwing for a reference
 * that is not one of the group.
 */
export function toFilterSlug(group: string, reference: string): string {
  const separator = reference.indexOf("/");

  if (separator < 1 || reference.slice(0, separator) !== group) {
    throw new Error(`The filter ${reference} is not one of ${group}.`);
  }

  return reference.slice(separator + 1);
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
