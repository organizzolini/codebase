import {
  createFileRoute,
  type ErrorComponentProps,
  stripSearchParams as stripSearchParameters,
  useRouter,
} from "@tanstack/react-router";

import { useCatalogQuery } from "@codebase/presentation";

import { GalleryError } from "../components/gallery-error/gallery-error";
import { MeanderawLogo } from "../components/meanderaw-logo/meanderaw-logo";
import { MeanderResults } from "../components/meanders-page/components/meander-results/meander-results";
import { useMeandersQuery } from "../components/meanders-page/hooks/use-meanders-query/use-meanders-query";
import { MeandersPage } from "../components/meanders-page/meanders-page";
import {
  DEFAULT_LAYOUT,
  EMPTY_ATTRIBUTES,
} from "../components/meanders-page/meanders-page.constants";
import {
  toCatalogOptions,
  validateMeandersSearch,
} from "../components/meanders-page/meanders-page.utilities";

import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The meanders come from the Meanderaw API, read in the browser only; the query lives in the link.
export const Route = createFileRoute("/")({
  component: IndexPage,
  errorComponent: IndexError,
  head: () => ({ meta: [{ title: "Meanderaw" }] }),
  // Started early and not awaited: the page shows its query bar meanwhile.
  loader: ({ context: { queryClient } }) => {
    // The page reads it too, and shows why it failed.
    void queryClient.query(toCatalogOptions()).catch(() => {});
  },
  search: {
    middlewares: [
      stripSearchParameters({ display: [], layout: DEFAULT_LAYOUT }),
    ],
  },
  ssr: false,
  // The attributes do not change, and every query change navigates.
  staleTime: Number.POSITIVE_INFINITY,
  validateSearch: validateMeandersSearch,
});

// 🧩 Component

/**
 * Renders a failed load, retrying by running the loader again.
 */
function IndexError(properties: Readonly<ErrorComponentProps>): ReactNode {
  const { error } = properties;
  // Typed by hand: this route is part of the tree the registered router type
  // is built from, so inferring it here would be circular.
  const router: { invalidate: () => Promise<void> } = useRouter();

  return (
    <GalleryError
      className="p-4"
      error={error}
      onRetry={() => {
        void router.invalidate();
      }}
    />
  );
}

/**
 * Renders the landing page's heading.
 */
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const search = Route.useSearch();
  const catalog = useCatalogQuery({
    empty: EMPTY_ATTRIBUTES,
    options: toCatalogOptions(),
    query: search,
  });
  const navigate = Route.useNavigate();

  const query = useMeandersQuery(
    catalog,
    search,
    (next: QueryState, options?: QueryNavigationOptions): void => {
      void navigate({ ...options, search: next });
    },
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section className="flex flex-col gap-3 p-4">
      <h1>
        <MeanderawLogo className="h-9 text-(--ink)" />
      </h1>
      {/* The results are passed in here, which keeps the bar within the limits. */}
      <MeandersPage query={query}>
        <MeanderResults query={query} />
      </MeandersPage>
    </section>
  );
}
