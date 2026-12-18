import {
  createFileRoute,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useEffect, useMemo, useSyncExternalStore } from "react";

import { loadCalendar } from "../components/index-calendar/calendar-loader.utilities";
import {
  answerReload,
  readFollowing,
} from "../components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { IndexCalendar } from "../components/index-calendar/index-calendar";
import { LayoutError } from "../components/layout-error/layout-error";
import { useWidthReload } from "../components/layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload";
import { useIndexParts } from "../components/layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { LayoutsSkeleton } from "../components/layouts-skeleton/layouts-skeleton";
import {
  createEventGroupFields,
  validateCalendarSearch,
} from "../components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useLayoutParameters } from "../components/query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters";
import { findLoadedFor } from "../components/query-bar/components/layout-strips/components/page-strip/calendar-page-place.utilities";
import { useUnofferedTags } from "../components/query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags";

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
  loader: async ({ abortController, location, preload }) =>
    readFollowing(location.search, {
      abortController,
      isPreload: preload,
      read: async (search, signal) =>
        loadCalendar(validateCalendarSearch(search), signal),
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
  const {
    getDefaultLayout,
    isWideViewport,
    readTimeZone,
    subscribeToViewport,
  } = useIndexParts();
  const loaded = Route.useLoaderData();
  // While a reload runs, the notice of why the window was empty waits for the new answer.
  const isFetching = Route.useMatch({
    select: (match) => match.isFetching !== false,
  });
  const { columns, filter, group, sort } = Route.useSearch({
    select: (search) => ({
      columns: search["select.columns"],
      filter: search.filter,
      group: search.group,
      sort: search.sort,
    }),
  });
  const { dropUnofferedTags } = useUnofferedTags();
  const timeZone = readTimeZone(loaded.dataset);
  const layoutHandlers = useLayoutParameters(timeZone);
  const isWide = useSyncExternalStore(subscribeToViewport, isWideViewport);
  const navigate = useNavigate({ from: "/" });
  useWidthReload({
    isLayoutNamed: layoutHandlers.params.layout !== undefined,
    isWide,
  });

  // 🏗 Setup
  const layout = layoutHandlers.params.layout ?? getDefaultLayout(isWide);
  // What the link names that the menus leave out; the page drops it from the link.
  const unoffered = useMemo(
    () =>
      dropUnofferedTags(
        { filter, group, "select.columns": columns, sort },
        createEventGroupFields(loaded.facets),
      ),
    [columns, dropUnofferedTags, filter, group, loaded.facets, sort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // A link naming a tag a menu leaves out is rewritten without it, in place.
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({
        replace: true,
        search: (previous) => ({ ...previous, ...unoffered }),
      });
    }
  }, [navigate, unoffered]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <section
      aria-busy={isFetching}
      className={`relative flex flex-col ${isWide ? "h-dvh" : "min-h-dvh"}`}
    >
      <h1 className="sr-only">Caelundas</h1>
      <IndexCalendar
        className="contents"
        isFetching={isFetching}
        isWide={isWide}
        layout={layout}
        layoutHandlers={layoutHandlers}
        loaded={loaded}
        shown={findLoadedFor(loaded, layout)}
        timeZone={timeZone}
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
