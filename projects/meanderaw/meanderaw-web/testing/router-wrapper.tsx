import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { useState } from "react";

import { createQueryClient } from "@codebase/presentation";

import type { ReactNode } from "react";

/**
 * Provides a router and a query client around a component under test.
 */
export function RouterWrapper(
  properties: Readonly<{ children: ReactNode }>,
): ReactNode {
  const { children } = properties;
  const [router] = useState(() =>
    createRouter({
      history: createMemoryHistory({ initialEntries: ["/"] }),
      routeTree: createRootRoute(),
    }),
  );
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterContextProvider router={router}>{children}</RouterContextProvider>
    </QueryClientProvider>
  );
}
