import { createFileRoute } from "@tanstack/react-router";

import { Spinner } from "@codebase/presentation";

import { LibraryPage } from "../../components/library-page/library-page";
import { librarySearchSchema } from "../../components/library-page/library-page.constants";
import {
  getLibrary,
  getLibraryFacets,
} from "../../components/library-page/library-page.utilities";

import type {
  GetLibraryInput,
  LibrarySearchParameters,
} from "../../components/library-page/library-page.types";
import type { ReactNode } from "react";

// 🧭 Route

/** Browses the library's authors, their books, and their texts, searched and paged from the URL. */
export const Route = createFileRoute("/library")({
  component: RoutePage,
  head: ({ match }) => {
    const { search } = match.search;
    const named = search === undefined || search === "" ? "" : `: ${search}`;

    return {
      meta: [
        { title: `Lexico - Library${named}` },
        {
          content: `Browse Latin authors, their books and texts${search === undefined || search === "" ? "" : ` matching ${search}`}, with their era and dates`,
          name: "description",
        },
      ],
    };
  },
  loader: async ({
    abortController: { signal },
    deps,
  }: {
    abortController: AbortController;
    deps: GetLibraryInput;
  }) => {
    const [facets, library] = await Promise.all([
      getLibraryFacets(signal),
      getLibrary(deps, signal),
    ]);

    return { facets, library };
  },
  loaderDeps: ({ search }: { search: LibrarySearchParameters }) => ({
    ...search,
    page: search.page ?? 1,
    search: search.search ?? "",
  }),
  pendingComponent: LibraryPending,
  validateSearch: librarySearchSchema,
});

// 🧩 Component

/**
 * What the page shows while its first read is slow.
 */
function LibraryPending(): ReactNode {
  return (
    <section className="flex justify-center p-8 max-md:pt-10">
      <h1 className="sr-only">Library</h1>
      <Spinner />
    </section>
  );
}

// 🧩 Component

/**
 * The library page, which its component lays out from the route's search and data.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const search = Route.useSearch();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Library</h1>
      <LibraryPage
        className="space-y-6"
        data={data}
        navigate={navigate}
        search={search}
      />
    </section>
  );
}
