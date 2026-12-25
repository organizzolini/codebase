import {
  createFileRoute,
  type ErrorComponentProps,
  stripSearchParams as stripSearchParameters,
  useRouter,
} from "@tanstack/react-router";

import { GalleryError } from "../components/gallery-error/gallery-error";
import { MeanderawLogo } from "../components/meanderaw-logo/meanderaw-logo";
import { MeandersPage } from "../components/meanders-page/meanders-page";
import { DEFAULT_LAYOUT } from "../components/meanders-page/meanders-page.constants";
import {
  readAttributes,
  toQueryCatalog,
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
  loader: async ({ context: { queryClient } }) =>
    toQueryCatalog(await readAttributes(queryClient)),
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
 * Renders the landing page's heading over the meanders.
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
    <section className="flex flex-col gap-3 p-4">
      <h1>
        <MeanderawLogo className="h-9 text-(--ink)" />
      </h1>
      <MeandersPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
