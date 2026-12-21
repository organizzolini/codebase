import {
  CatalogDocument,
  NumberDocument,
} from "../../graphql/generated/operations";
import { ApiError } from "../numbers-page/numbers-page.constants";
import { queryApi, toError } from "../numbers-page/numbers-page.utilities";

import { MAX_NUMBER, NUMBER_PATTERN } from "./number-page.constants";

import type { NumberQuery } from "../../graphql/generated/operations";
import type { ApiCatalog } from "../numbers-page/numbers-page.types";

// 🌎 Public Functions

/**
 * Whether a term of a sequence has a page of its own.
 */
export function isStoredNumber(term: number): boolean {
  return Number.isInteger(term) && term >= 1 && term <= MAX_NUMBER;
}

/**
 * The number's page and the catalog that names its fields and tags, read together; undefined when the API does not know the number.
 */
export async function readNumberPage(
  value: number,
): Promise<undefined | { catalog: ApiCatalog; page: NumberQuery["number"] }> {
  try {
    const [{ number }, { catalog }] = await Promise.all([
      queryApi(NumberDocument, { value }),
      queryApi(CatalogDocument, {}),
    ]);

    return { catalog, page: number };
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      return undefined;
    }

    throw toError(error);
  }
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
