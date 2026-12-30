import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
} from "@tanstack/react-router";

import { useCatalogQuery } from "@codebase/presentation";

import { LibraryPage } from "../../components/library-page/library-page";
import {
  EMPTY_LIBRARY_ATTRIBUTES,
  LIBRARY_DEFAULT_LAYOUT,
} from "../../components/library-page/library-page.constants";
import {
  listLibrarySearches,
  toLibraryCatalogOptions,
  validateLibrarySearch,
} from "../../components/library-page/library-page.utilities";

import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

// 🧭 Route

/** Browses the library's texts, as the link's query groups, filters and sorts them. */
export const Route = createFileRoute("/library")({
  component: RoutePage,
  head: ({ match }) => {
    const [search] = listLibrarySearches(match.search);

    return {
      meta: [
        {
          title: `Lexico - Library${search === undefined ? "" : `: ${search}`}`,
        },
        {
          content: `Browse Latin authors, their books and texts${search === undefined ? "" : ` matching ${search}`}, with their era and dates`,
          name: "description",
        },
      ],
    };
  },
  // Started early and not awaited: the page shows its query bar meanwhile.
  loader: ({
    context: { queryClient },
  }: {
    context: { queryClient: QueryClient };
  }) => {
    // The page reads it too, and shows why it failed.
    void queryClient.query(toLibraryCatalogOptions()).catch(() => {});
  },
  search: {
    middlewares: [
      stripSearchParameters({ display: [], layout: LIBRARY_DEFAULT_LAYOUT }),
      // The router keeps what no query names, such as an old link's filters.
      ({ next, search }) => validateLibrarySearch({ ...next(search) }),
    ],
  },
  staleTime: Number.POSITIVE_INFINITY,
  validateSearch: validateLibrarySearch,
});

// 🧩 Component

/**
 * The library, over the query its link holds.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks
  const search = Route.useSearch();
  const catalog = useCatalogQuery({
    empty: EMPTY_LIBRARY_ATTRIBUTES,
    options: toLibraryCatalogOptions(),
    query: search,
  });
  const navigate = Route.useNavigate();

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    void navigate({ ...options, search: next });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // On a phone the sidebar's button is fixed over the top of the page.
  return (
    <section className="space-y-6 max-md:pt-10">
      <h1 className="text-3xl font-bold">Library</h1>
      <LibraryPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
