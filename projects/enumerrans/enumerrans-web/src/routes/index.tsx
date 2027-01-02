import {
  createFileRoute,
  stripSearchParams as stripSearchParameters,
} from "@tanstack/react-router";

import { useCatalogQuery } from "@codebase/presentation";

import { useNumbersShape } from "../components/numbers-page/components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape";
import { NumbersPage } from "../components/numbers-page/numbers-page";
import {
  DEFAULT_LAYOUT,
  EMPTY_ATTRIBUTES,
  VIEWS,
} from "../components/numbers-page/numbers-page.constants";
import {
  toCatalogOptions,
  validateNumbersSearch,
} from "../components/numbers-page/numbers-page.utilities";
import { RouteFailure } from "../components/route-failure/route-failure";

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
  // Started early and not awaited: the page shows its query bar meanwhile.
  loader: ({ context: { queryClient } }) => {
    // The page reads it too, and shows why it failed.
    void queryClient.query(toCatalogOptions()).catch(() => {});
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
  // The attributes do not change, and every query change navigates.
  staleTime: Number.POSITIVE_INFINITY,
  validateSearch: validateNumbersSearch,
});

// 🧩 Component

/**
 * Renders the landing page's heading.
 */
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const search = Route.useSearch();
  const { toViewed } = useNumbersShape();
  const catalog = useCatalogQuery({
    empty: EMPTY_ATTRIBUTES,
    options: toCatalogOptions(),
    // Names what the view sets too, so the bar shows it meanwhile.
    query: toViewed(VIEWS, search),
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
