import { notFound } from "@tanstack/react-router";

import { ApiError, toError } from "@codebase/presentation";

import {
  NumberAttributesDocument,
  NumberDocument,
} from "../../graphql/generated/operations";
import { queryApi } from "../numbers-page/numbers-page.constants";

import { MAX_NUMBER, NUMBER_PATTERN } from "./number-page.constants";

import type {
  NumberAttributesQuery,
  NumberQuery,
} from "../../graphql/generated/operations";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Makes the router answer not found, so the route renders its not-found view.
 */
export function failNotFound(): never {
  notFound({ throw: true });
  throw new Error("notFound did not throw");
}

/**
 * Whether a term of a sequence has a page of its own.
 */
export function isStoredNumber(term: number): boolean {
  return Number.isInteger(term) && term >= 1 && term <= MAX_NUMBER;
}

/**
 * The number's page and the attributes, read together. Unknown numbers are not found; unknown attributes are an error.
 */
export async function readNumberPage(
  queryClient: QueryClient,
  value: number,
): Promise<{
  attributes: NumberAttributesQuery["attributes"]["attributes"];
  page: NumberQuery["number"];
}> {
  const [page, { attributes }] = await Promise.all([
    queryClient
      .query({
        queryFn: async ({ signal }) =>
          queryApi(NumberDocument, { value }, { signal }),
        queryKey: ["number", value],
      })
      .then(({ number }) => number, failMissingNumber),
    queryClient
      .query({
        // Its own document: no count or bucket, so nothing analytical to wait on.
        queryFn: async ({ signal }) =>
          queryApi(NumberAttributesDocument, {}, { signal }),
        queryKey: ["number-attributes"],
      })
      .then(({ attributes: answer }) => answer),
  ]);

  return { attributes, page };
}

/**
 * The number a route's parameter names; a parameter that names none the page serves is not found, with no request made.
 */
export function readValueParameter(parameter: string): number {
  return toNumberValue(parameter) ?? failNotFound();
}

/**
 * The number a route's parameter names, or undefined when it names none the page serves.
 */
export function toNumberValue(parameter: string): number | undefined {
  const value = Number(parameter);

  return NUMBER_PATTERN.test(parameter) && value <= MAX_NUMBER
    ? value
    : undefined;
}

// 🔏 Private Functions

/**
 * Turns a failed number read into not found when the API does not know the number, and rethrows anything else.
 */
function failMissingNumber(error: unknown): never {
  if (error instanceof ApiError && error.code === "NOT_FOUND") {
    return failNotFound();
  }

  throw toError(error);
}
