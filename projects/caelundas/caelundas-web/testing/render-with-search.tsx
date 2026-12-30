import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  defaultParseSearch,
  defaultStringifySearch,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { act, render } from "@testing-library/react";
import { createContext, use } from "react";
import { onTestFinished, vi } from "vitest";

import { validateCalendarSearch } from "../src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { createQueryWrapper } from "./api/query-client";
import { MetricCatalogFixture } from "./metrics/metric-catalog";

import type { CalendarSearch } from "../src/components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { ReactNode } from "react";
import type { MockInstance } from "vitest";

/**
 * What a test reads back: the link the hooks wrote.
 */
export interface RenderedSearch {
  /** The link's search now, as the route validates it. */
  getSearch: () => CalendarSearch;
  /** Moves the link, as a click on a link elsewhere on the page would. */
  setSearch: (search: Readonly<Record<string, unknown>>) => Promise<void>;
}

/**
 * What a test may change about the page.
 */
export interface RenderWithSearchOptions {
  /** Whether the metric catalog is already loaded; it is by default. */
  hasCatalog?: boolean;
  /** Whether the router moves the page's scroll, as the site's does; off by default. */
  hasScroll?: boolean;
}

/**
 * The children the wrapper hands the index route.
 */
const SlotContext = createContext<ReactNode>(null);

/**
 * The router and link a component stands on.
 */
export interface SearchWrapper extends RenderedSearch {
  /** The entries in history; a push adds one, a replace none. */
  getHistoryLength: () => number;
  /** Wraps what `render` draws in a router opened on the link. */
  wrapper: (properties: { children: ReactNode }) => ReactNode;
}

/**
 * Opens a memory router over the loaded catalog on a link; what `wrapper` draws reads and writes it.
 */
export async function createSearchWrapper(
  search: Readonly<Record<string, unknown>> = {},
  options: Readonly<RenderWithSearchOptions> = {},
): Promise<SearchWrapper> {
  const { hasCatalog = true, hasScroll = false } = options;
  const root = createRootRoute({ component: Outlet });
  const Slot = (): ReactNode => {
    const children = use(SlotContext);

    return hasCatalog ? (
      <MetricCatalogFixture>{children}</MetricCatalogFixture>
    ) : (
      children
    );
  };
  const index = createRoute({
    component: Slot,
    getParentRoute: () => root,
    path: "/",
    validateSearch: validateCalendarSearch,
  });
  const history = createMemoryHistory({
    initialEntries: [`/${defaultStringifySearch(search)}`],
  });
  const router = createRouter({
    history,
    routeTree: root.addChildren([index]),
    scrollRestoration: hasScroll,
  });

  await router.load();

  const QueryWrapper = createQueryWrapper();

  return {
    getHistoryLength: () => history.length,
    getSearch: () =>
      validateCalendarSearch(defaultParseSearch(history.location.search)),
    setSearch: async (next) => {
      await act(async () => {
        history.push(`/${defaultStringifySearch(next)}`);
        await Promise.resolve();
      });
    },
    wrapper: ({ children }) => (
      <QueryWrapper>
        <SlotContext value={children}>
          <RouterProvider router={router} />
        </SlotContext>
      </QueryWrapper>
    ),
  };
}

/**
 * Renders a component in a memory router over the loaded catalog; its hooks read and write the link.
 */
export async function renderWithSearch(
  ui: ReactNode,
  search: Readonly<Record<string, unknown>> = {},
  options: Readonly<RenderWithSearchOptions> = {},
): Promise<RenderedSearch> {
  const { getSearch, setSearch, wrapper } = await createSearchWrapper(
    search,
    options,
  );

  await act(async () => {
    render(ui, { wrapper });
    await Promise.resolve();
  });

  return { getSearch, setSearch };
}

/**
 * Watches the page's scroll until the test ends; a router moves it only with `hasScroll`.
 */
export function watchScroll(): MockInstance<typeof globalThis.scrollTo> {
  const scrollTo = vi.spyOn(globalThis, "scrollTo").mockReturnValue();
  onTestFinished(() => {
    scrollTo.mockRestore();
  });

  return scrollTo;
}
