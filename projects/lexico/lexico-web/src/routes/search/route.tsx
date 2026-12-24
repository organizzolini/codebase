import { createFileRoute, redirect } from "@tanstack/react-router";
import * as z from "zod/mini";

import { toSearchQuery } from "../../components/dictionary-page/dictionary-page.utilities";

import type { ReactNode } from "react";

// 🧭 Route

/** Sends an old search link to the same search in the dictionary. */
export const Route = createFileRoute("/search")({
  beforeLoad: ({ search }) => {
    redirect({
      search: toSearchQuery(search.query ?? ""),
      throw: true,
      to: "/dictionary",
    });
  },
  component: RoutePage,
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
