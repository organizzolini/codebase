import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import { CalendarPage } from "../components/calendar-page/calendar-page";
import {
  calendarPageOptions,
  dropHiddenPages,
  primeCalendarPage,
  readOpeningView,
} from "../components/calendar-page/calendar-page-query.utilities";
import { LayoutError } from "../components/calendar-page/components/layout-error/layout-error";
import { MetricCatalogProvider } from "../components/calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider";
import { useIndexParts } from "../components/layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { LayoutsSkeleton } from "../components/layouts-skeleton/layouts-skeleton";
import {
  describeLinkError,
  readCalendarSearch,
  validateCalendarSearch,
} from "../components/query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The calendar reads only in the browser: the events come from the Caelundas API, and a slow first load shows a skeleton.
//
// The page is a query, so the loader only starts it; a later link keeps the page up while its answer loads.
export const Route = createFileRoute("/")({
  beforeLoad: async ({ cause, context: { queryClient }, preload, search }) => {
    if (
      cause !== "stay" &&
      search.filter === undefined &&
      search.group === undefined &&
      search.sort === undefined
    ) {
      const view = await readOpeningView(queryClient, search);

      if (view !== undefined) {
        redirect({
          replace: true,
          search: { ...search, ...view },
          throw: true,
          to: "/",
        });
      }
    }

    // Here, as the router runs no loader for a link that arrives during the first load.
    // A preload is started by the loader alone, dropping nothing.
    if (!preload) {
      const page = calendarPageOptions(queryClient, search);

      // Started first, so the reads it shares with a dropped load carry on.
      void primeCalendarPage(queryClient, page);
      dropHiddenPages(queryClient, page);
    }
  },
  component: IndexPage,
  errorComponent: IndexFailure,
  // The tab is named for the application, not for the project it is built in.
  head: () => ({ meta: [{ title: "Caelundas" }] }),
  // Awaited by the router, which shows the skeleton meanwhile.
  loader: async ({ context: { queryClient }, location }) =>
    primeCalendarPage(
      queryClient,
      calendarPageOptions(queryClient, validateCalendarSearch(location.search)),
    ),
  pendingComponent: IndexPending,
  pendingMs: 200,
  ssr: false,
  validateSearch: validateCalendarSearch,
});

// 🧩 Component

/**
 * Renders a link that cannot be read, else a failed load with a retry.
 */
function IndexError(
  properties: Readonly<Pick<ErrorComponentProps, "error" | "reset">>,
): ReactNode {
  const { error, reset } = properties;

  const fault = describeLinkError(error);

  if (fault !== undefined) return <LayoutError error={fault} />;

  return (
    <LayoutError
      error={error}
      onRetry={reset}
    />
  );
}

/**
 * Renders what stopped the route itself; a retry reloads, which opens the link afresh.
 */
function IndexFailure(
  properties: Readonly<Pick<ErrorComponentProps, "error">>,
): ReactNode {
  const { error } = properties;
  const { history } = useRouter();

  return (
    <IndexError
      error={error}
      reset={() => {
        history.go(0);
      }}
    />
  );
}

/**
 * Renders the landing page's heading.
 */
// The calendar fills the viewport in the data's zone; the layout the link names wins, else a phone opens on the table, wider on month.
function IndexPage(): ReactNode {
  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useIndexParts();
  const client = useQueryClient();
  // Without the sky's keys, so a sky change does not re-render the page.
  const search = Route.useSearch({ select: readCalendarSearch });
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  // While another link loads, the last answer stays up and the empty notice waits.
  const options = calendarPageOptions(client, search);
  const { data, error, isError, isFetching, refetch } = useQuery({
    ...options,
    // A link that failed shows the skeleton on Retry, not the page before it.
    placeholderData: (previous) =>
      client.getQueryState(options.queryKey)?.errorUpdateCount === 0
        ? previous
        : undefined,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (isError) {
    return (
      <IndexError
        error={error}
        reset={() => {
          void refetch();
        }}
      />
    );
  }

  if (data === undefined) {
    return <LayoutsSkeleton layout={search.layout} />;
  }

  // 🎨 Markup
  return (
    <section
      aria-busy={isFetching}
      className={`relative flex flex-col ${isWide ? "h-dvh" : "min-h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      {/* Above the page, whose own hooks tell metrics from tags by it. */}
      <MetricCatalogProvider className="contents">
        <CalendarPage
          className="contents"
          isFetching={isFetching}
          isWide={isWide}
          loaded={data}
        />
      </MetricCatalogProvider>
    </section>
  );
}

/**
 * Renders the skeleton of the layout the link names while the first load runs.
 */
function IndexPending(): ReactNode {
  return <LayoutsSkeleton layout={Route.useSearch().layout} />;
}
