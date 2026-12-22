import { createFileRoute } from "@tanstack/react-router";

import { NumbersPage } from "../components/numbers-page/numbers-page";
import {
  queryApi,
  toQueryCatalog,
  validateNumbersSearch,
} from "../components/numbers-page/numbers-page.utilities";
import { RouteFailure } from "../components/route-failure/route-failure";
import { CatalogDocument } from "../graphql/generated/operations";

import type { QueryState } from "@codebase/presentation";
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
    const { catalog } = await queryApi(CatalogDocument, {});

    return toQueryCatalog(catalog);
  },
  ssr: false,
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
  const handleChange = (next: QueryState): void => {
    void navigate({ search: next });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Enumerrans</h1>
      <NumbersPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
