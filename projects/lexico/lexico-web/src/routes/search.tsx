import { createFileRoute, useRouter } from "@tanstack/react-router";

import { Button } from "@codebase/presentation";

import { SearchPage as SearchPageContent } from "../components/search-page/search-page";
import {
  getSearch,
  searchSchema,
} from "../components/search-page/search-page.constants";

import type { SearchParameters } from "../components/search-page/search-page.types";
import type { ReactNode } from "react";

// 🧭 Route

/** Searches Latin and English at once, best match first. */
export const Route = createFileRoute("/search")({
  component: SearchPage,
  errorComponent: SearchError,
  head: ({ match }) => {
    const { query } = match.search;

    return {
      meta: [
        {
          title:
            query === undefined
              ? "Lexico - Search"
              : `Lexico - Search: ${query}`,
        },
        {
          content: `Search Latin and English${query === undefined ? "" : ` for ${query}`} translations, principal parts, part of speech, and other grammatical information`,
          name: "description",
        },
        {
          content: `Latin, English${query === undefined ? "" : `, ${query}`}, translation, grammar, principal parts, part of speech`,
          name: "keywords",
        },
      ],
    };
  },
  loader: async ({ deps }: { deps: { query: string } }) =>
    getSearch({ data: { query: deps.query } }),
  loaderDeps: ({ search }: { search: SearchParameters }) => ({
    query: search.query ?? "",
  }),
  validateSearch: searchSchema,
});

// 🧩 Component

/**
 * What the page shows when the API cannot answer, with a way to ask again.
 */
function SearchError(): ReactNode {
  const { invalidate } = useRouter();

  return (
    <section className="space-y-4 text-center">
      <h1 className="sr-only">Search</h1>
      <p className="text-muted-foreground">Search is unavailable right now.</p>
      <Button
        onClick={() => {
          void invalidate();
        }}
        variant="outline"
      >
        Try again
      </Button>
    </section>
  );
}

// 🧩 Component

/**
 * The search page, which its component lays out from the route's search and data.
 */
function SearchPage(): ReactNode {
  // 🪝 Hooks
  const navigate = Route.useNavigate();
  const { query } = Route.useSearch();
  const results = Route.useLoaderData();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section>
      <h1 className="sr-only">Search</h1>
      <SearchPageContent
        className="contents"
        navigate={navigate}
        query={query ?? ""}
        results={results}
      />
    </section>
  );
}
