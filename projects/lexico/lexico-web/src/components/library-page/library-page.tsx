import { LibraryGrid } from "./components/library-grid/library-grid";
import { LibraryNoResults } from "./components/library-no-results/library-no-results";
import { LibraryPagination } from "./components/library-pagination/library-pagination";
import { LibraryPastEnd } from "./components/library-past-end/library-past-end";
import { LibraryToolbar } from "./components/library-toolbar/library-toolbar";
import { useLibraryPage } from "./hooks/use-library-page/use-library-page";
import { useLibraryPagination } from "./hooks/use-library-pagination/use-library-pagination";
import { LIBRARY_PAGE_SIZE } from "./library-page.constants";

import type {
  LibraryFacetsResult,
  LibraryNavigate,
  LibraryPageResult,
  LibrarySearchParameters,
} from "./library-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties LibraryPage accepts.
 */
export interface LibraryPageProperties {
  className?: string;
  data: { facets: LibraryFacetsResult; library: LibraryPageResult };
  navigate: LibraryNavigate;
  search: LibrarySearchParameters;
}

// 🧩 Component

/**
 * The library page's body: a toolbar of search, filters, and sort over a grid of
 * authors, with numbered pages beneath.
 */
export function LibraryPage(
  properties: Readonly<LibraryPageProperties>,
): ReactNode {
  const { className, navigate } = properties;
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
  const {
    handleFilters,
    handleGroups,
    handleLimit,
    handlePage,
    handleSearch,
    handleSorts,
  } = useLibraryPage(navigate);

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-page"
    >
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
