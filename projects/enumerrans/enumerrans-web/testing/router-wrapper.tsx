import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { useState } from "react";

import type { ReactNode } from "react";

/**
 * Provides a router around a component under test, for one that links to routes.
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

  return (
    <RouterContextProvider router={router}>{children}</RouterContextProvider>
  );
}
