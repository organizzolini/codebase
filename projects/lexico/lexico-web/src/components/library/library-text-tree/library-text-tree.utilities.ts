import {
  LibraryChildrenDocument,
  LibraryWorksDocument,
} from "../../../graphql/generated/operations";
import { queryApi } from "../../search/search-results/search.utilities";
import { toFilters, toSort } from "../library-grid/library-grid.utilities";

import {
  LIBRARY_CHILDREN_PAGE_SIZE,
  LIBRARY_WORKS_PAGE_SIZE,
} from "./library-text-tree-api.constants";

import type {
  GetLibraryChildrenInput,
  GetLibraryWorksInput,
  LibraryTextsPage,
} from "./library-text-tree.types";

// 🌎 Public Functions

/** Asks the API for one page of the Texts under a Text. */
export async function fetchLibraryChildren(
  input: Readonly<GetLibraryChildrenInput>,
): Promise<LibraryTextsPage> {
  const { libraryChildren } = await queryApi(LibraryChildrenDocument, {
    page: input.page,
    pageSize: LIBRARY_CHILDREN_PAGE_SIZE,
    parentTextId: input.parentTextId,
    search: input.search,
  });
  return libraryChildren;
}

/** Asks the API for one page of an author's top-level works under the library's filters. */
export async function fetchLibraryWorks(
  input: Readonly<GetLibraryWorksInput>,
): Promise<LibraryTextsPage> {
  const { libraryWorks } = await queryApi(LibraryWorksDocument, {
    authorId: input.authorId,
    filters: toFilters(input),
    page: input.page,
    pageSize: LIBRARY_WORKS_PAGE_SIZE,
    search: input.search,
    sort: toSort(input),
  });
  return libraryWorks;
}

// 🔏 Private Functions
