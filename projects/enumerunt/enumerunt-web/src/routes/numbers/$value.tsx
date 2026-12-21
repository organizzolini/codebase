import { createFileRoute, Link } from "@tanstack/react-router";

import { NumberPage } from "../../components/number-page/number-page";
import { MAX_NUMBER } from "../../components/number-page/number-page.constants";
import {
  readNumberPage,
  toNumberValue,
} from "../../components/number-page/number-page.utilities";
import { QueryFailure } from "../../components/numbers-page/components/query-failure/query-failure";
import { DEFAULT_LAYOUT } from "../../components/numbers-page/numbers-page.constants";
import { toError } from "../../components/numbers-page/numbers-page.utilities";

import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * One number's page: its fields, tags, divisors, sequences and partners.
 */
// A parameter that names no number the explorer serves reads as undefined, so the page is not found without a request.
export const Route = createFileRoute("/numbers/$value")({
  component: ValuePage,
  errorComponent: ValueFailure,
  loader: async ({ params: parameters }) => {
    const value = toNumberValue(parameters.value);

    return value === undefined ? undefined : readNumberPage(value);
  },
  ssr: false,
});

// 🧩 Component

/**
 * Renders why the number could not be read.
 */
function ValueFailure(properties: Readonly<ErrorComponentProps>): ReactNode {
  return (
    <section className="flex flex-col gap-4 p-4">
      <QueryFailure error={toError(properties.error)} />
    </section>
  );
}

/**
 * Renders the page for a parameter that names no number the explorer serves.
 */
function ValueNotFound(): ReactNode {
  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Not found</h1>
      <p>Only the numbers from 1 to {MAX_NUMBER} have pages.</p>
      <Link
        search={{ display: [], layout: DEFAULT_LAYOUT }}
        to="/"
      >
        Back to the list
      </Link>
    </section>
  );
}

/**
 * Renders the number the route names, or that it is not found.
 */
function ValuePage(): ReactNode {
  // 🪝 Hooks
  const data = Route.useLoaderData();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (data === undefined) {
    return <ValueNotFound />;
  }

  // 🎨 Markup
  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Number {data.page.value}</h1>
      <NumberPage
        catalog={data.catalog}
        page={data.page}
      />
    </section>
  );
}
