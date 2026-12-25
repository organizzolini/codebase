import { QueryClientProvider } from "@tanstack/react-query";
import { Router } from "@tanstack/react-router";

import { createQueryClient } from "@codebase/presentation";

import { RouteFailure } from "./components/route-failure/route-failure";
import { routeTree } from "./routeTree.gen";

/**
 * Creates the application router, which TanStack Start calls once per request
 * on the server and once on the client.
 */
export function getRouter(): Router<typeof routeTree> {
  // This site builds static: the only server is the build's, drawing the shell.
  const queryClient = createQueryClient();

  return new Router({
    context: { queryClient },
    defaultErrorComponent: RouteFailure,
    defaultPreload: "intent",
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
