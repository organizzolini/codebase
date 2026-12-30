import { readQuery, SEARCH_EITHER } from "@codebase/presentation";

import {
  LibraryAttributesDocument,
  LibraryDocument,
  LibraryFacetsDocument,
} from "../../graphql/generated/operations";
import {
  CATALOG_TIME_LIMIT,
  VALUE_TYPES,
} from "../dictionary-page/dictionary-page.constants";
import { READ_TIME_LIMIT } from "../lexeme-card/lexeme-card.constants";
import { readApi } from "../lexeme-card/lexeme-card.utilities";

import {
  LIBRARY_DEFAULT_LAYOUT,
  LIBRARY_LAYOUTS,
  LIBRARY_PAGE_SIZE,
  LIBRARY_SEARCH,
} from "./library-page.constants";

import type {
  LibraryFilters,
  LibraryRange,
  LibrarySort,
} from "../../graphql/generated/operations";
import type {
  ApiLibraryAttributes,
  GetLibraryInput,
  LibraryCatalog,
  LibraryFacetsResult,
  LibraryPageResult,
} from "./library-page.types";
import type { CatalogQueryOptions, QueryState } from "@codebase/presentation";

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

/** The texts a query searches every field for, the search box's first. */
export function listLibrarySearches({
  filtering,
}: Pick<QueryState, "filtering">): string[] {
  const rules = (filtering?.rules ?? []).filter(
    ({ field, negated }) => field === LIBRARY_SEARCH.field && negated !== true,
  );

  return [
    ...rules.filter(({ either }) => either === SEARCH_EITHER),
    ...rules.filter(({ either }) => either !== SEARCH_EITHER),
  ]
    .map(({ values }) => values[0]?.trim() ?? "")
    .filter((text) => text !== "");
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

/** The query bar's catalog: the API's attributes as they are. */
export function toLibraryCatalog(api: ApiLibraryAttributes): LibraryCatalog {
  const grouped: string[] = [];
  const selected: string[] = [];
  let defaultSort: LibraryCatalog["defaultSort"];

  for (const row of api.attributes) {
    if (row.isGroupingDefault) grouped.push(row.slug);
    if (row.isSelectingDefault) selected.push(row.slug);
    if (row.isSortingDefault) {
      defaultSort = { field: row.slug, order: "ASCENDING" };
    }
  }

  return {
    attributes: api.attributes.map((row) => ({
      ...row,
      valueType: row.valueType && VALUE_TYPES[row.valueType],
    })),
    defaultGrouping: grouped.length === 0 ? undefined : { facets: grouped },
    defaultSelecting: {
      attributes: selected,
      metrics: api.metrics.map(({ slug }) => slug),
    },
    defaultSort,
    displays: [],
    // The API ranks nothing, so relevance is no sort.
    isRanked: false,
    layouts: LIBRARY_LAYOUTS,
    limits: api.limits,
    metrics: api.metrics,
    search: [LIBRARY_SEARCH],
    sorts: [
      { name: "Count", note: "Headings by how many texts", slug: "count" },
      ...api.metrics,
    ],
    views: [],
  };
}

/** The query options of the query bar's catalog. */
export function toLibraryCatalogOptions(): CatalogQueryOptions<
  ApiLibraryAttributes,
  LibraryCatalog
> {
  return {
    queryFn: async ({ signal }) => {
      const { libraryAttributes } = await readApi(
        LibraryAttributesDocument,
        {},
        { signal, subject: "The library", timeLimit: CATALOG_TIME_LIMIT },
      );

      return libraryAttributes;
    },
    queryKey: ["library-attributes"],
    select: toLibraryCatalog,
  };
}

/** The query of a search, as the search box writes it. */
export function toLibrarySearch(text: string): QueryState {
  return validateLibrarySearch({
    filtering: {
      rules: [
        { ...LIBRARY_SEARCH, either: SEARCH_EITHER, values: [text.trim()] },
      ],
    },
  });
}

/** The sorts the URL names, in order, or null for the API's default order. */
export function toSort(input: Readonly<GetLibraryInput>): LibrarySort[] | null {
  return input.sort ?? null;
}

/** The query a link's search holds; an old link's holds none. */
export function validateLibrarySearch(
  search: Record<string, unknown>,
): QueryState {
  return readQuery(search, {
    layout: LIBRARY_DEFAULT_LAYOUT,
    layouts: LIBRARY_LAYOUTS.map(({ slug }) => slug),
  });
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
