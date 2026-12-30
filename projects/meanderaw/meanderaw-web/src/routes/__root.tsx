import {
  ClientOnly,
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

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
    links: [
      { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
      { href: applicationCss, rel: "stylesheet" },
    ],
    meta: [
      { charSet: "utf8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "MeanderawWeb" },
    ],
  }),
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
    <html
      className="dark"
      lang="en"
    >
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
