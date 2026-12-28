import {
  LibraryChildrenDocument,
  LibraryWorksDocument,
} from "../../../../../../../../../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../../../../../../../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../../../../../../../lexeme-card/lexeme-card.utilities";
import {
  toFilters,
  toSort,
} from "../../../../../../../../library-page.utilities";
import {
  LIBRARY_CHILDREN_PAGE_SIZE,
  LIBRARY_WORKS_PAGE_SIZE,
} from "../../library-text-tree.constants";

import type { GetLibraryInput } from "../../../../../../../../library-page.types";
import type { LibraryTextsPage } from "../../library-text-tree.types";
import type { UseLibraryTextsResult } from "./use-library-texts.types";

// 🧩 Hook

/**
 * Reads an author's works and a work's parts.
 */
export function useLibraryTexts(): UseLibraryTextsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getLibraryChildren, getLibraryWorks };
}

// 🔏 Private Functions

/** Reads one page of the Texts under a Text, for an expanded work. */
async function getLibraryChildren(
  input: Readonly<{ page: number; parentTextId: string; search: string }>,
  signal?: AbortSignal,
): Promise<LibraryTextsPage> {
  const { libraryChildren } = await readApi(
    LibraryChildrenDocument,
    {
      page: input.page,
      pageSize: LIBRARY_CHILDREN_PAGE_SIZE,
      parentTextId: input.parentTextId,
      search: input.search,
    },
    { signal, subject: "The library", timeLimit: READ_TIME_LIMIT },
  );

  return libraryChildren;
}

/** Reads one page of an author's top-level works, for a card's load more. */
async function getLibraryWorks(
  input: Readonly<GetLibraryInput & { authorId: string }>,
  signal?: AbortSignal,
): Promise<LibraryTextsPage> {
  const { libraryWorks } = await readApi(
    LibraryWorksDocument,
    {
      authorId: input.authorId,
      filters: toFilters(input),
      page: input.page,
      pageSize: LIBRARY_WORKS_PAGE_SIZE,
      search: input.search,
      sort: toSort(input),
    },
    { signal, subject: "The library", timeLimit: READ_TIME_LIMIT },
  );

  return libraryWorks;
}
