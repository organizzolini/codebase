import { QueryClientProvider } from "@tanstack/react-query";

import { createQueryClient } from "../../src/components/calendar-frame/events-api.utilities";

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
