import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import { PAGE_KEY } from "../src/components/calendar-page/calendar-page-query.constants";
import { getRouter } from "../src/router";

import { retryAtOnce } from "./api/query-client";
import { serveCalendarApi } from "./calendar/calendar-api/calendar-api";

import type {
  CalendarApi,
  CalendarApiOptions,
} from "./calendar/calendar-api/calendar-api";

// The real root renders a whole `<html>` document, which cannot mount inside
// the `<div>` a test renders into, so routes are rendered under a bare root.
vi.mock(import("../src/routes/__root"), async () => {
  const { createRootRoute } = await import("@tanstack/react-router");

  return { Route: createRootRoute() };
});

/**
 * What a route test may change about the API it renders against.
 */
export interface RenderRouteOptions {
  /**
   * The API the route reads, as `serveCalendarApi` serves it; pass your own to
   * inspect it or to vary events or failures.
   */
  api?: CalendarApi | CalendarApiOptions;
  /**
   * Renders before the first load settles, so a test can see what shows
   * while it is pending. On by default.
   */
  waitForLoad?: boolean;
}

// The time a first page may take on a slow continuous integration runner.
const LOAD_WAIT = { timeout: 10_000 };

// Every route reads the mocked API's fixture unless a test serves another,
// which `readServedApi` hands back for what it was asked.

// The router the last route test rendered, which `readOpenLink` reads the link from.
let rendered: ReturnType<typeof getRouter> | undefined;

/**
 * Forgets the reads the last rendered route keeps, not its pages, so only a page loaded anew asks again.
 */
export function forgetCachedReads(): void {
  rendered?.options.context.queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== PAGE_KEY,
  });
}

/**
 * Moves the last rendered route to another link on the same router, as a strip change does, without rendering it again.
 */
export async function navigateCalendarRoute(path: string): Promise<void> {
  if (rendered === undefined) {
    throw new Error("No route is rendered to navigate");
  }

  await rendered.navigate({ href: path });
}

/**
 * The search of the link the last rendered route shows, as a strip change leaves it.
 */
export function readLinkSearch(): Readonly<Record<string, unknown>> {
  return rendered?.state.location.search ?? {};
}

/**
 * The groups the link holds open, as the last rendered router holds it.
 */
export function readOpenLink(): string[] {
  const open: unknown = rendered?.state.location.search.open;

  return Array.isArray(open) ? (open as string[]) : [];
}

/**
 * Renders the application's router at a path through the shared route
 * renderer, against the API a test hands it or the mocked API's fixture.
 */
export async function renderCalendarRoute(
  path: string,
  options: RenderRouteOptions = {},
): Promise<void> {
  if (options.api === undefined || !("requests" in options.api)) {
    serveCalendarApi(options.api);
  }

  const router = getRouter();

  retryAtOnce(router.options.context.queryClient);
  rendered = router;

  if (options.waitForLoad === false) {
    // The shared renderer settles the load first, which an API that never
    // answers would hold forever, so this renders on the pending state.
    router.update({
      ...router.options,
      history: createMemoryHistory({ initialEntries: [path] }),
      scrollRestoration: false,
    });
    render(<RouterProvider router={router} />);

    return;
  }

  await renderRoute(router, path);
  // The router settles as the page's controls show; its events land after.
  await waitFor(() => {
    if (screen.queryByTestId("layout-loading") !== null) {
      throw new Error("The first page is still loading");
    }
  }, LOAD_WAIT);
}
