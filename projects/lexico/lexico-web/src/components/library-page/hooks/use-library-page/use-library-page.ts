import { useCallback } from "react";

import type { LibraryGroupField } from "../../../../graphql/generated/operations";
import type {
  LibraryFilterParameters,
  LibraryNavigate,
  LibrarySearchParameters,
  LibrarySortEntry,
} from "../../library-page.types";
import type { UseLibraryPageResult } from "./use-library-page.types";

// 🧩 Hook

/**
 * Turns what the library page's controls ask for into changes of its URL.
 */
export function useLibraryPage(
  navigate: LibraryNavigate,
): UseLibraryPageResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const update = useCallback(
    (patch: Partial<LibrarySearchParameters>): void => {
      void navigate({ search: (previous) => ({ ...previous, ...patch }) });
    },
    [navigate],
  );
  const handleSearch = useCallback(
    (nextSearch: string): void => {
      update({ page: undefined, search: nextSearch || undefined });
    },
    [update],
  );
  const handleFilters = (next: LibraryFilterParameters): void => {
    void navigate({
      search: (previous) => ({
        group: previous.group,
        limit: previous.limit,
        search: previous.search,
        sort: previous.sort,
        ...next,
      }),
    });
  };
  const handleGroups = (nextGroups: LibraryGroupField[]): void => {
    update({
      group: nextGroups.length === 0 ? undefined : nextGroups,
      page: undefined,
    });
  };
  const handleSorts = (nextSorts: LibrarySortEntry[]): void => {
    update({
      page: undefined,
      sort: nextSorts.length === 0 ? undefined : nextSorts,
    });
  };
  const handleLimit = (nextLimit: number): void => {
    update({ limit: nextLimit, page: undefined });
  };
  const handlePage = (nextPage: number): void => {
    update({ page: nextPage === 1 ? undefined : nextPage });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleFilters,
    handleGroups,
    handleLimit,
    handlePage,
    handleSearch,
    handleSorts,
  };
}
