import { QueryClientProvider } from "@tanstack/react-query";
import { Router } from "@tanstack/react-router";

import { createQueryClient } from "./components/calendar-frame/events-api.utilities";
import { PageNotFound } from "./components/page-not-found/page-not-found";
import { routeTree } from "./routeTree.gen";

/**
 * Creates the application router, which TanStack Start calls once per request
 * on the server and once on the client.
 */
export function getRouter(): Router<typeof routeTree, "never", true> {
  const queryClient = createQueryClient();

  return new Router({
    context: { queryClient },
    defaultNotFoundComponent: () => <PageNotFound />,
    defaultPreload: "intent",
    // Query keeps what is read, so every preload asks it.
    defaultPreloadStaleTime: 0,
    // A page that selects part of the search is rendered again only when that
    // part changed. The skyfield hook's overrides stay stable through it: if
    // it is removed, pass `structuralSharing: true` to that hook's select.
    defaultStructuralSharing: true,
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
