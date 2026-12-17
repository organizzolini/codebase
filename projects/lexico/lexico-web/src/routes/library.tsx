import { createFileRoute } from "@tanstack/react-router";

import { LibraryPage as LibraryPageContent } from "../components/library-page/library-page";
import {
  getLibrary,
  getLibraryFacets,
  librarySearchSchema,
} from "../components/library-page/library-page.constants";

import type {
  GetLibraryInput,
  LibrarySearchParameters,
} from "../components/library-page/library-page.types";
import type { ReactNode } from "react";

// 🧭 Route

/** Browses the library's authors, their books, and their texts, searched and paged from the URL. */
export const Route = createFileRoute("/library")({
  component: LibraryPage,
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
  loader: async ({ deps }: { deps: GetLibraryInput }) => {
    const [facets, library] = await Promise.all([
      getLibraryFacets(),
      getLibrary({ data: deps }),
    ]);

    return { facets, library };
  },
  loaderDeps: ({ search }: { search: LibrarySearchParameters }) => ({
    ...search,
    page: search.page ?? 1,
    search: search.search ?? "",
  }),
  validateSearch: librarySearchSchema,
});

// 🧩 Component

/**
 * The library page, which its component lays out from the route's search and data.
 */
function LibraryPage(): ReactNode {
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
      <LibraryPageContent
        className="space-y-6"
        data={data}
        navigate={navigate}
        search={search}
      />
    </section>
  );
}
