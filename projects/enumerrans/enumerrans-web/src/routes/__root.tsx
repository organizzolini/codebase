import {
  ClientOnly,
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

import { RootNotFound } from "../components/root-not-found/root-not-found";
import applicationCss from "../styles/application.css?url";

import type { QueryClient } from "@tanstack/react-query";
import type { Register } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The document shell every other route renders inside.
 */
export const Route = createRootRoute<
  Register,
  undefined,
  { queryClient: QueryClient }
>({
  component: RootComponent,
  head: () => ({
    links: [{ href: applicationCss, rel: "stylesheet" }],
    meta: [
      { charSet: "utf8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "EnumerransWeb" },
    ],
  }),
  notFoundComponent: () => <RootNotFound />,
  shellComponent: RootDocument,
});

// 🧩 Component

/**
 * Renders the matched route once the browser has taken over.
 */
function RootComponent(): ReactNode {
  // The browser hydrates one shell, drawn by the build, at every path, so it shows
  // nothing that depends on one.
  return (
    <ClientOnly>
      <Outlet />
    </ClientOnly>
  );
}

/**
 * Renders the HTML document around the matched route.
 */
function RootDocument(
  properties: Readonly<{ children: ReactNode }>,
): ReactNode {
  const { children } = properties;

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
