import { print } from "graphql";
import { z } from "zod";

import { toQueryInput } from "@codebase/presentation";

import {
  ApiError,
  DEFAULT_ENUMERUNT_API_URL,
  LAYOUTS,
  responseSchema,
  searchSchema,
} from "./numbers-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type { ApiCatalog } from "./numbers-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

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
    .catch(DEFAULT_ENUMERUNT_API_URL)
    .parse(environment["VITE_ENUMERUNT_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new ApiError(body.errors[0].message, body.errors[0].extensions?.code);
  }

  return z.custom<TResult>().parse(body.data);
}

/**
 * The query the API is asked for one heading's page: the state without its
 * layout and display, and the path of the heading opened.
 */
export function toApiQuery(
  state: QueryState,
  path: readonly string[],
): QueryInput {
  return {
    ...toQueryInput(state),
    ...(path.length === 0 ? {} : { path: [...path] }),
  };
}

/** The query bar's catalog: metrics as displays, fields as ranges. */
export function toQueryCatalog(catalog: ApiCatalog): QueryCatalog {
  return {
    displays: catalog.metrics.map((metric) => toOption(metric)),
    fields: catalog.fields.map((field) => ({
      ...toOption(field),
      numeric: true,
    })),
    groups: catalog.groups.map((group) => toOption(group)),
    layouts: LAYOUTS,
    tags: catalog.tags.map((tag) => toOption(tag)),
    views: catalog.views.map((view) => toOption(view)),
  };
}

/**
 * Reads the query out of a link's search, mending what is invalid.
 */
export function validateNumbersSearch(
  search: Record<string, unknown>,
): QueryState {
  return searchSchema.parse(search);
}

// 🔏 Private Functions

/** An option, linking each OEIS sequence it cites. */
function toOption(
  option: Readonly<{
    name: string;
    note: string;
    oeis?: readonly string[];
    slug: string;
  }>,
): QueryCatalogOption {
  const { name, note, oeis = [], slug } = option;

  return {
    links: oeis.map((id) => ({ href: `https://oeis.org/${id}`, label: id })),
    name,
    note: note === "" ? undefined : note,
    slug,
  };
}
