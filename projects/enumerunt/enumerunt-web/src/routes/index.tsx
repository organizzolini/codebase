import { createFileRoute } from "@tanstack/react-router";

import { QueryFailure } from "../components/numbers-page/components/query-failure/query-failure";
import { NumbersPage } from "../components/numbers-page/numbers-page";
import {
  queryApi,
  toError,
  toQueryCatalog,
  validateNumbersSearch,
} from "../components/numbers-page/numbers-page.utilities";
import { CatalogDocument } from "../graphql/generated/operations";

import type { QueryState } from "@codebase/presentation";
import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The numbers come from the Enumerunt API, read in the browser only; the query lives in the link.
export const Route = createFileRoute("/")({
  component: IndexPage,
  errorComponent: IndexFailure,
  head: () => ({ meta: [{ title: "Enumerunt" }] }),
  loader: async () => {
    const { catalog } = await queryApi(CatalogDocument, {});

    return toQueryCatalog(catalog);
  },
  ssr: false,
  validateSearch: validateNumbersSearch,
});

// 🧩 Component

/**
 * Renders why the catalog could not be read.
 */
function IndexFailure(properties: Readonly<ErrorComponentProps>): ReactNode {
  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Enumerunt</h1>
      <QueryFailure error={toError(properties.error)} />
    </section>
  );
}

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
      <h1 className="text-xl font-semibold">Enumerunt</h1>
      <NumbersPage
        catalog={catalog}
        onChange={handleChange}
        value={search}
      />
    </section>
  );
}
