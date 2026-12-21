import { createServerFn as createServerFunction } from "@tanstack/react-start";

import {
  LibraryChildrenDocument,
  LibraryWorksDocument,
} from "../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../../search-page/search-page.utilities";
import { toFilters, toSort } from "../../../../../../library-page.utilities";

import {
  getLibraryChildrenInputSchema,
  getLibraryWorksInputSchema,
  LIBRARY_CHILDREN_PAGE_SIZE,
  LIBRARY_WORKS_PAGE_SIZE,
} from "./library-text-tree-api.constants";

import type { LibraryTextsPage } from "./library-text-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Reads one page of the Texts under a Text, for an expanded work.
 */
export const getLibraryChildren = createServerFunction({ method: "GET" })
  .validator(getLibraryChildrenInputSchema)
  .handler(async ({ data }): Promise<LibraryTextsPage> => {
    const { libraryChildren } = await queryApi(LibraryChildrenDocument, {
      page: data.page,
      pageSize: LIBRARY_CHILDREN_PAGE_SIZE,
      parentTextId: data.parentTextId,
      search: data.search,
    });

    return libraryChildren;
  });

/**
 * Reads one page of an author's top-level works, for a card's load more.
 */
export const getLibraryWorks = createServerFunction({ method: "GET" })
  .validator(getLibraryWorksInputSchema)
  .handler(async ({ data }): Promise<LibraryTextsPage> => {
    const { libraryWorks } = await queryApi(LibraryWorksDocument, {
      authorId: data.authorId,
      filters: toFilters(data),
      page: data.page,
      pageSize: LIBRARY_WORKS_PAGE_SIZE,
      search: data.search,
      sort: toSort(data),
    });

    return libraryWorks;
  });
