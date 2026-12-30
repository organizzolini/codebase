import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
} from "@tanstack/react-router";

import { useCatalogQuery } from "@codebase/presentation";

import { DictionaryUnavailable } from "../../components/dictionary-page/components/dictionary-unavailable/dictionary-unavailable";
import { DictionaryPage } from "../../components/dictionary-page/dictionary-page";
import {
  DEFAULT_LAYOUT,
  EMPTY_ATTRIBUTES,
} from "../../components/dictionary-page/dictionary-page.constants";
import {
  findSearch,
  toCatalogOptions,
  validateDictionarySearch,
} from "../../components/dictionary-page/dictionary-page.utilities";

import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

// 🧭 Route

/** Lists the dictionary's lemmas, as the link's query groups, filters and sorts them. */
export const Route = createFileRoute("/dictionary")({
  component: RoutePage,
  errorComponent: DictionaryUnavailable,
  head: ({ match }) => {
    const search = findSearch(match.search);

    return {
      meta: [
        {
          title:
            search === ""
              ? "Lexico - Dictionary"
              : `Lexico - Search: ${search}`,
        },
        {
          content:
            "Browse every Latin lemma: group, filter and sort by part of speech, inflection, frequency and more",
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
    void queryClient.query(toCatalogOptions()).catch(() => {});
  },
  search: {
    middlewares: [
      stripSearchParameters({ display: [], layout: DEFAULT_LAYOUT }),
    ],
  },
  staleTime: Number.POSITIVE_INFINITY,
  validateSearch: validateDictionarySearch,
});

// 🧩 Component

/**
 * The dictionary, over the query its link holds.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks
  const search = Route.useSearch();
  const catalog = useCatalogQuery({
    empty: EMPTY_ATTRIBUTES,
    options: toCatalogOptions(),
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
  // On a phone the sidebar's button is fixed over the top of the page, so this
  // and the other states start beneath it.
  return (
    <section className="max-md:pt-10">
      <h1 className="sr-only">Dictionary</h1>
      <DictionaryPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
