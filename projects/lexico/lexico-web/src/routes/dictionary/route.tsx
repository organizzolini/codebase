import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
} from "@tanstack/react-router";

import { DictionaryPending } from "../../components/dictionary-page/components/dictionary-pending/dictionary-pending";
import { DictionaryUnavailable } from "../../components/dictionary-page/components/dictionary-unavailable/dictionary-unavailable";
import { DictionaryPage } from "../../components/dictionary-page/dictionary-page";
import { DEFAULT_LAYOUT } from "../../components/dictionary-page/dictionary-page.constants";
import {
  findSearch,
  readCatalog,
  toCatalogOptions,
  validateDictionarySearch,
} from "../../components/dictionary-page/dictionary-page.utilities";

import { toVariant } from "../../components/dictionary-page/prototype/lexeme-rows.prototype";

import type { Variant } from "../../components/dictionary-page/prototype/lexeme-rows.prototype";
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
  head: ({ loaderData, match }) => {
    // No catalog, as when it cannot be read, names no search.
    const search = loaderData ? findSearch(loaderData, match.search) : "";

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
  loader: async ({
    context: { queryClient },
  }: {
    context: { queryClient: QueryClient };
  }) => readCatalog(queryClient),
  pendingComponent: DictionaryPending,
  search: {
    middlewares: [
      stripSearchParameters({ display: [], layout: DEFAULT_LAYOUT }),
    ],
  },
  staleTime: Number.POSITIVE_INFINITY,
  // PROTOTYPE: keeps `variant` beside the query.
  validateSearch: (
    search: Record<string, unknown>,
  ): QueryState & { variant?: Variant } => ({
    ...validateDictionarySearch(search),
    variant: toVariant(search["variant"]),
  }),
});

// 🧩 Component

/**
 * The dictionary, over the query its link holds.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks
  const { data: catalog } = useSuspenseQuery(toCatalogOptions());
  const { variant = "heading", ...search } = Route.useSearch();
  const navigate = Route.useNavigate();

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    void navigate({ ...options, search: { ...next, variant } });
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
        onVariantChange={(next) => {
          void navigate({
            replace: true,
            search: { ...search, variant: next },
          });
        }}
        variant={variant}
        value={search}
      />
    </section>
  );
}
