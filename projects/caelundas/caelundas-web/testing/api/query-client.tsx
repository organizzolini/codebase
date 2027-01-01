import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";

import { createQueryClient } from "@codebase/presentation";

import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

/**
 * A wrapper giving what it renders the client, a fresh one unless told.
 */
export function createQueryWrapper(
  client: QueryClient = createTestQueryClient(),
): (properties: { children?: ReactNode }) => ReactNode {
  return ({ children }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

/**
 * The query wrapper in a router of no pages, for what follows the page's navigations without one of its own.
 */
export function createRouterQueryWrapper(
  client?: QueryClient,
): (properties: { children?: ReactNode }) => ReactNode {
  const QueryWrapper = createQueryWrapper(client);
  const router = createRouter({
    history: createMemoryHistory(),
    routeTree: createRootRoute(),
  });

  return ({ children }) => (
    <RouterContextProvider router={router}>
      <QueryWrapper>{children}</QueryWrapper>
    </RouterContextProvider>
  );
}

/**
 * The application's client, retrying at once.
 */
export function createTestQueryClient(): QueryClient {
  return retryAtOnce(createQueryClient());
}

/**
 * Keeps a client's defaults, without the wait before a retry.
 */
export function retryAtOnce(client: QueryClient): QueryClient {
  const defaults = client.getDefaultOptions();

  client.setDefaultOptions({
    ...defaults,
    queries: { ...defaults.queries, retryDelay: 0 },
  });

  return client;
}
