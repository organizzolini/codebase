import { LibraryGrid } from "./components/library-grid/library-grid";
import { LibraryNoResults } from "./components/library-no-results/library-no-results";
import { LibraryPagination } from "./components/library-pagination/library-pagination";
import { LibraryPastEnd } from "./components/library-past-end/library-past-end";
import { LibraryToolbar } from "./components/library-toolbar/library-toolbar";
import { useLibraryPagination } from "./hooks/use-library-pagination/use-library-pagination";
import { LIBRARY_PAGE_SIZE } from "./library-page.constants";

import type { LibraryGroupField } from "../../graphql/generated/operations";
import type {
  LibraryFacetsResult,
  LibrarySortEntry,
} from "./components/library-toolbar/library-toolbar.types";
import type {
  LibraryFilterParameters,
  LibraryNavigate,
  LibraryPageResult,
  LibrarySearchParameters,
} from "./library-page.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * The library page's body: a toolbar of search, filters, and sort over a grid of
 * authors, with numbered pages beneath.
 */
export function LibraryPage(
  properties: Readonly<{
    data: { facets: LibraryFacetsResult; library: LibraryPageResult };
    navigate: LibraryNavigate;
    search: LibrarySearchParameters;
  }>,
): ReactNode {
  const { navigate } = properties;
  const { facets, library } = properties.data;
  const {
    group,
    limit = LIBRARY_PAGE_SIZE,
    page = 1,
    search = "",
    sort,
    ...filters
  } = properties.search;

  // 🪝 Hooks
  const { isPastEnd } = useLibraryPagination();

  // 🏗 Setup
  const hasFilters = Object.values(filters).some(
    (value) => value !== undefined,
  );
  const pastEnd = isPastEnd(page, library.totalCount, library.pageCount);

  // 💪 Handlers
  const update = (patch: Partial<LibrarySearchParameters>): void => {
    void navigate({ search: (previous) => ({ ...previous, ...patch }) });
  };
  const handleSearch = (nextSearch: string): void => {
    update({ page: undefined, search: nextSearch || undefined });
  };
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

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div className="space-y-6">
      <LibraryToolbar
        facets={facets}
        filters={filters}
        groups={group}
        limit={limit}
        onFilters={handleFilters}
        onGroups={handleGroups}
        onLimit={handleLimit}
        onPage={handlePage}
        onSearch={handleSearch}
        onSorts={handleSorts}
        page={page}
        pageCount={library.pageCount}
        search={search}
        sorts={sort}
        totalCount={library.totalCount}
      />
      {library.totalCount === 0 ? (
        <LibraryNoResults
          hasFilters={hasFilters}
          onClearSearch={() => {
            handleSearch("");
          }}
          onResetFilters={() => {
            handleFilters({});
          }}
          search={search}
        />
      ) : pastEnd ? (
        <LibraryPastEnd
          onLastPage={() => {
            handlePage(library.pageCount);
          }}
          page={page}
          pageCount={library.pageCount}
        />
      ) : (
        <>
          <LibraryGrid
            authors={library.authors}
            groups={group}
            query={{ ...filters, search, sort }}
          />
          <LibraryPagination
            onPageChange={handlePage}
            page={page}
            pageCount={library.pageCount}
          />
        </>
      )}
    </div>
  );
}
