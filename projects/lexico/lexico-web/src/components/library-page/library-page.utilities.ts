import {
  LibraryDocument,
  LibraryFacetsDocument,
} from "../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../lexeme-card/lexeme-card.constants";
import { readApi } from "../lexeme-card/lexeme-card.utilities";

import { LIBRARY_PAGE_SIZE } from "./library-page.constants";

import type {
  LibraryFilters,
  LibraryRange,
  LibrarySort,
} from "../../graphql/generated/operations";
import type {
  GetLibraryInput,
  LibraryFacetsResult,
  LibraryPageResult,
} from "./library-page.types";

// 🌎 Public Functions

/** Reads one page of the library, narrowed by a search when one is given. */
export async function getLibrary(
  input: Readonly<GetLibraryInput>,
  signal?: AbortSignal,
): Promise<LibraryPageResult> {
  const { library } = await readApi(
    LibraryDocument,
    {
      filters: toFilters(input),
      group: input.group ?? null,
      page: input.page,
      pageSize: input.limit ?? LIBRARY_PAGE_SIZE,
      search: input.search,
      sort: toSort(input),
    },
    { signal, subject: "The library", timeLimit: READ_TIME_LIMIT },
  );

  return library;
}

/** Reads the provinces, inscription types, and materials the library offers. */
export async function getLibraryFacets(
  signal?: AbortSignal,
): Promise<LibraryFacetsResult> {
  const { libraryFacets } = await readApi(
    LibraryFacetsDocument,
    {},
    { signal, subject: "The library", timeLimit: READ_TIME_LIMIT },
  );

  return libraryFacets;
}

/** The filters the URL names, as the API reads them. */
export function toFilters(input: Readonly<GetLibraryInput>): LibraryFilters {
  return {
    authorYears: toRange(input.authorYearsMinimum, input.authorYearsMaximum),
    eras: orNull(input.eras),
    inscriptionTypes: orNull(input.inscriptionTypes),
    inscriptionYears: toRange(
      input.inscriptionYearsMinimum,
      input.inscriptionYearsMaximum,
    ),
    lineCount: toRange(input.lineCountMinimum, input.lineCountMaximum),
    materials: orNull(input.materials),
    printYears: toRange(input.printYearsMinimum, input.printYearsMaximum),
    provinces: orNull(input.provinces),
    wordCount: toRange(input.wordCountMinimum, input.wordCountMaximum),
  };
}

/** The sorts the URL names, in order, or null for the API's default order. */
export function toSort(input: Readonly<GetLibraryInput>): LibrarySort[] | null {
  return input.sort ?? null;
}

// 🔏 Private Functions

/** Null for an unset filter, which is how the API reads "no filter". */
function orNull<T>(value: T | undefined): null | T {
  return value ?? null;
}

/** A range with at least one bound, or null when the filter is not set. */
function toRange(
  minimum: number | undefined,
  maximum: number | undefined,
): LibraryRange | null {
  return minimum === undefined && maximum === undefined
    ? null
    : { max: maximum ?? null, min: minimum ?? null };
}
