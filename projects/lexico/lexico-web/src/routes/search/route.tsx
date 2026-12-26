import { createFileRoute, redirect } from "@tanstack/react-router";
import * as z from "zod/mini";

import { DictionaryPending } from "../../components/dictionary-page/components/dictionary-pending/dictionary-pending";
import { DictionaryUnavailable } from "../../components/dictionary-page/components/dictionary-unavailable/dictionary-unavailable";
import {
  readCatalog,
  toSearchQuery,
} from "../../components/dictionary-page/dictionary-page.utilities";

import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

// 🧭 Route

/** Sends a text to its search in the dictionary. */
export const Route = createFileRoute("/search")({
  beforeLoad: async ({
    context: { queryClient },
    search,
  }: {
    context: { queryClient: QueryClient };
    search: { query?: string | undefined };
  }) => {
    // The search looks in the fields the catalog names.
    const catalog = await readCatalog(queryClient);

    redirect({
      search: toSearchQuery(catalog, search.query ?? ""),
      throw: true,
      to: "/dictionary",
    });
  },
  component: RoutePage,
  errorComponent: DictionaryUnavailable,
  pendingComponent: DictionaryPending,
  // The router reads a query such as `12` as a number.
  validateSearch: z.object({ query: z.optional(z.coerce.string()) }),
});

// 🧩 Component

/**
 * Names the page, which the redirect leaves before it shows.
 */
function RoutePage(): ReactNode {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section>
      <h1>Search</h1>
    </section>
  );
}
