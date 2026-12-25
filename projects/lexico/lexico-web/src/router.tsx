import { dehydrate, hydrate, QueryClientProvider } from "@tanstack/react-query";
import { Router } from "@tanstack/react-router";
import * as z from "zod/mini";

import { createQueryClient } from "@codebase/presentation";

import { routeTree } from "./routeTree.gen";

import type { DehydratedState } from "@tanstack/react-query";

/**
 * Creates the application router, which TanStack Start calls once per request
 * on the server and once on the client.
 */
export function getRouter(): Router<typeof routeTree> {
  const queryClient = createQueryClient();

  return new Router({
    context: { queryClient },
    defaultPreload: "intent",
    // Successful reads go with the server's page, so the browser does not ask
    // again. The router cannot tell that the API's JSON is serializable.
    dehydrate: (): Record<string, object> => ({
      reads: z.custom<object>().parse(dehydrate(queryClient)),
    }),
    hydrate: (sent) => {
      hydrate(queryClient, z.custom<DehydratedState>().parse(sent["reads"]));
    },
    routeTree,
    scrollRestoration: true,
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
}

declare module "@tanstack/react-router" {
  /** Registers the router, typing links and hooks to its routes. */
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
