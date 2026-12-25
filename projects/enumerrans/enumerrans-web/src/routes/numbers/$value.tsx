import { createFileRoute } from "@tanstack/react-router";

import { NumberPage } from "../../components/number-page/number-page";
import { MAX_NUMBER } from "../../components/number-page/number-page.constants";
import {
  readNumberPage,
  readValueParameter,
  toNumberValue,
} from "../../components/number-page/number-page.utilities";
import { RouteFailure } from "../../components/route-failure/route-failure";
import { RouteNotFound } from "../../components/route-not-found/route-not-found";

import type { ReactNode } from "react";

// 🧭 Route

/**
 * One number's page: its fields, tags, divisors, sequences and partners.
 */
// A parameter that names no number the page serves is not found, with no request made.
export const Route = createFileRoute("/numbers/$value")({
  component: ValuePage,
  errorComponent: RouteFailure,
  head: ({ params: parameters }: { params: { value: string } }) => ({
    meta: [{ title: `Number ${parameters.value}` }],
  }),
  loader: async ({ context: { queryClient }, params: parameters }) =>
    readNumberPage(queryClient, readValueParameter(parameters.value)),
  notFoundComponent: NumberNotFound,
  ssr: false,
});

// 🧩 Component

/**
 * Renders why the page is not found: the number is outside the stored range or the API does not know it.
 */
function NumberNotFound(): ReactNode {
  // 🪝 Hooks
  const value = toNumberValue(Route.useParams().value);

  // 🎨 Markup
  return (
    <RouteNotFound
      className="flex flex-col gap-4 p-4"
      message={
        value === undefined
          ? `Only the numbers from 1 to ${MAX_NUMBER.toLocaleString("en-US")} have pages.`
          : `The number ${value.toLocaleString("en-US")} is not in the database.`
      }
    />
  );
}

/**
 * Renders the number the route names.
 */
function ValuePage(): ReactNode {
  // 🪝 Hooks
  const data = Route.useLoaderData();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Number {data.page.value}</h1>
      <NumberPage
        attributes={data.attributes}
        className="flex flex-col gap-6"
        page={data.page}
      />
    </section>
  );
}
