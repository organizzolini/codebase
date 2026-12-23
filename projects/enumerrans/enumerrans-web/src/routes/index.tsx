import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
} from "@tanstack/react-router";

import { toQueryCatalog } from "../components/numbers-page/components/numbers-query-bar/numbers-catalog.utilities";
import { NumbersPage } from "../components/numbers-page/numbers-page";
import { DEFAULT_LAYOUT } from "../components/numbers-page/numbers-page.constants";
import {
  queryApi,
  readLimits,
  validateNumbersSearch,
} from "../components/numbers-page/numbers-page.utilities";
import { RouteFailure } from "../components/route-failure/route-failure";
import { CatalogDocument } from "../graphql/generated/operations";

import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The numbers come from the Enumerrans API, read in the browser only; the query lives in the link.
export const Route = createFileRoute("/")({
  component: IndexPage,
  errorComponent: RouteFailure,
  head: () => ({ meta: [{ title: "Enumerrans" }] }),
  loader: async () => {
    const [{ catalog }, limits] = await Promise.all([
      queryApi(CatalogDocument, {}),
      readLimits(),
    ]);

    return { ...toQueryCatalog(catalog), limits };
  },
  search: {
    middlewares: [
      stripSearchParameters({
        display: [],
        layout: DEFAULT_LAYOUT,
      }),
    ],
  },
  ssr: false,
  // The catalog does not change, and every query change navigates.
  staleTime: Number.POSITIVE_INFINITY,
  validateSearch: validateNumbersSearch,
});

// 🧩 Component

/**
 * Renders the landing page's heading.
 */
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const catalog = Route.useLoaderData();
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
  return (
    <section className="p-4">
      {/* For screen readers only: nothing is seen above the query bar. */}
      <h1 className="sr-only">Enumerrans</h1>
      <NumbersPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
