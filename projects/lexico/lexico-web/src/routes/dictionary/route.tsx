import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
  useRouter,
} from "@tanstack/react-router";

import { Button, Spinner } from "@codebase/presentation";

import { DictionaryPage } from "../../components/dictionary-page/dictionary-page";
import { DEFAULT_LAYOUT } from "../../components/dictionary-page/dictionary-page.constants";
import {
  findSearch,
  readDictionary,
  toCatalogOptions,
  validateDictionarySearch,
} from "../../components/dictionary-page/dictionary-page.utilities";

import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";
import type { ParsedLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/** Lists the dictionary's lemmas, as the link's query groups, filters and sorts them. */
export const Route = createFileRoute("/dictionary")({
  component: RoutePage,
  errorComponent: DictionaryError,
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
  // Read into the client, which a server's page is drawn and sent from.
  loader: async ({
    context: { queryClient },
    location,
  }: {
    context: { queryClient: QueryClient };
    location: ParsedLocation;
  }) => readDictionary(queryClient, location.search),
  pendingComponent: DictionaryPending,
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
 * What the page shows when the API cannot answer, with a way to ask again.
 */
function DictionaryError(): ReactNode {
  const { invalidate } = useRouter();

  return (
    <section className="space-y-4 text-center max-md:pt-10">
      <h1 className="sr-only">Dictionary</h1>
      <p className="text-muted-foreground">
        The dictionary is unavailable right now.
      </p>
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
 * What the page shows while its first read is slow.
 */
function DictionaryPending(): ReactNode {
  return (
    <section className="flex justify-center p-8 max-md:pt-10">
      <h1 className="sr-only">Dictionary</h1>
      <Spinner />
    </section>
  );
}

// 🧩 Component

/**
 * The dictionary, over the query its link holds.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks
  const { data: catalog } = useSuspenseQuery(toCatalogOptions());
  const search = Route.useSearch();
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
