import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import { CalendarFrame } from "../components/calendar-frame/calendar-frame";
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
  head: () => ({
    links: [
      { href: applicationCss, rel: "stylesheet" },
      { href: "/manifest.json", rel: "manifest" },
      { href: "/icon-192.png", rel: "icon", type: "image/png" },
      // An iPhone takes its Home Screen picture from here alone.
      { href: "/apple-touch-icon.png", rel: "apple-touch-icon" },
    ],
    meta: [
      { charSet: "utf8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { content: "#0a0a0a", name: "theme-color" },
      { title: "CaelundasWeb" },
    ],
  }),
  shellComponent: RootDocument,
});

// 🧩 Component

/**
 * Renders the HTML document around the matched route.
 */
function RootDocument(
  properties: Readonly<{ children: ReactNode }>,
): ReactNode {
  let { children } = properties;

  children = <CalendarFrame className="contents">{children}</CalendarFrame>;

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
