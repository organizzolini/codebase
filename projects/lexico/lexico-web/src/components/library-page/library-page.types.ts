import type {
  LibraryFacetsQuery,
  LibraryQuery,
  LibrarySortDirection,
  LibrarySortField,
} from "../../graphql/generated/operations";
import type {
  getLibraryInputSchema,
  librarySearchSchema,
} from "./library-page.constants";
import type * as z from "zod/mini";

// 🏷️ Types

/** The library page the route asks the server function for. */
export type GetLibraryInput = z.infer<typeof getLibraryInputSchema>;

/** One Author card, with its top-level works and match ranges. */
export type LibraryAuthorRow = LibraryPageResult["authors"][number];

/** The distinct values the library offers to filter on, with counts. */
export type LibraryFacetsResult = LibraryFacetsQuery["libraryFacets"];

/** The filters the library URL may carry, apart from search, sort, limit, and page. */
export type LibraryFilterParameters = Omit<
  LibrarySearchParameters,
  "group" | "limit" | "page" | "search" | "sort"
>;

/** One match range the API reports for a field's value. */
export type LibraryMatchRow = LibraryAuthorRow["matches"][number];

/** What the page calls to change the library URL's search parameters. */
export type LibraryNavigate = (options: {
  search: (previous: LibrarySearchParameters) => LibrarySearchParameters;
}) => unknown;

/** One page of the library, as the API answers it. */
export type LibraryPageResult = LibraryQuery["library"];

/** What the library was asked for, apart from the page: search, filters, and sort. */
export type LibraryRequest = Omit<GetLibraryInput, "limit" | "page">;

/** The search parameters the library URL may carry. */
export type LibrarySearchParameters = z.infer<typeof librarySearchSchema>;

/**
 * A run of authors under one group heading, or none.
 */
export interface LibrarySection {
  heading: null | string;
  rows: LibraryAuthorRow[];
}

/** One active sort: an attribute and the direction it orders in. */
export interface LibrarySortEntry {
  direction: LibrarySortDirection;
  field: LibrarySortField;
}

/** One Text in a card's hierarchy, with its child count and match ranges. */
export type LibraryTextRow = LibraryAuthorRow["works"][number];
