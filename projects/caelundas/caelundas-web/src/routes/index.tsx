import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import { CalendarPage } from "../components/calendar-page/calendar-page";
import { loadCalendar } from "../components/calendar-page/components/index-calendar/calendar-loader.utilities";
import {
  answerReload,
  readFollowing,
} from "../components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { LayoutError } from "../components/layout-error/layout-error";
import { useIndexParts } from "../components/layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { LayoutsSkeleton } from "../components/layouts-skeleton/layouts-skeleton";
import { validateCalendarSearch } from "../components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { OPENING_VIEW_SEARCH } from "../components/query-bar/components/layout-strips/components/view-strip/view-strip.constants";

import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🧭 Route

/**
 * The landing page.
 */
// The calendar reads only in the browser: the events come from the Caelundas API, and a slow first load shows a skeleton.
//
// Later loads reload in the background, so the page stays up; search is read from the location, not loader dependencies.
export const Route = createFileRoute("/")({
  beforeLoad: ({ cause, search }) => {
    if (
      cause !== "stay" &&
      search.filter === undefined &&
      search.group === undefined &&
      search.sort === undefined
    ) {
      redirect({
        replace: true,
        search: { ...search, ...OPENING_VIEW_SEARCH },
        throw: true,
        to: "/",
      });
    }
  },
  component: IndexPage,
  errorComponent: IndexError,
  // The tab is named for the application, not for the project it is built in.
  head: () => ({ meta: [{ title: "Caelundas" }] }),
  pendingComponent: IndexPending,
  pendingMs: 200,
  // A change to the backdrop's keys alone skips even the reload, unless a load runs, which it joins.
  shouldReload: ({ location, preload }) =>
    answerReload(location.search, { isPreload: preload }),
  ssr: false,
  validateSearch: validateCalendarSearch,

  // A link that arrives while this runs is read before it returns, as the router hands that link the running load's answer.
  loader: async ({ abortController, context, location, preload }) =>
    readFollowing(location.search, {
      abortController,
      isPreload: preload,
      read: async (search, signal) =>
        loadCalendar(
          context.queryClient,
          validateCalendarSearch(search),
          signal,
        ),
    }),
});

// 🧩 Component

/**
 * Renders a failed load, retrying by running the loader again.
 */
function IndexError(properties: Readonly<ErrorComponentProps>): ReactNode {
  const { error } = properties;
  // Typed by hand: this route is part of the tree the registered router type
  // is built from, so inferring it here would be circular.
  const router: { invalidate: () => Promise<void> } = useRouter();

  return (
    <LayoutError
      error={error}
      onRetry={() => {
        void router.invalidate();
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
  const loaded = Route.useLoaderData();
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isFetching = Route.useMatch({
    select: (match) => match.isFetching === "loader",
  });
  const { columns, filter, group, sort } = Route.useSearch({
    select: (search) => ({
      columns: search["select.columns"],
      filter: search.filter,
      group: search.group,
      sort: search.sort,
    }),
  });
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section
      aria-busy={isFetching}
      className={`relative flex flex-col ${isWide ? "h-dvh" : "min-h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      <CalendarPage
        className="contents"
        columns={columns}
        filter={filter}
        group={group}
        isFetching={isFetching}
        isWide={isWide}
        loaded={loaded}
        sort={sort}
      />
    </section>
  );
}

/**
 * Renders the skeleton of the layout the link names while the first load runs.
 */
function IndexPending(): ReactNode {
  return <LayoutsSkeleton layout={Route.useSearch().layout} />;
}
