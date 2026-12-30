import { hashKey, noop } from "@tanstack/react-query";

import { readDates } from "@codebase/presentation";

import { findValuedAttributes } from "../calendar-frame/events-api.utilities";
import { OPENING_VIEW_ID } from "../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";
import { listKnownViews } from "../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";
import { getCalendarReloadKey } from "../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readDateView } from "../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { readOpeningLayout } from "../query-bar/hooks/use-layout-parameters/layout-names.utilities";

import { PAGE_KEY } from "./calendar-page-query.constants";
import {
  loadCalendar,
  readWindowDays,
} from "./components/index-calendar/calendar-loader.utilities";
import { parseCalendarDate } from "./components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { ReadOptions } from "../calendar-frame/events-api.types";
import type { ViewSearch } from "../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { CalendarSearch } from "../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarData } from "./components/index-calendar/calendar-loader.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** The page a link names, keyed by what its layout reads and the day it anchors on. */
export function calendarPageOptions(
  client: QueryClient,
  search: CalendarSearch,
): ReadOptions<CalendarData> & { retry: false; retryOnMount: false } {
  // A link naming no layout opens on the one its width gives.
  const view = readDateView(
    readDates(search.filtering?.rules),
    readOpeningLayout(search.layout),
  );
  const day = parseCalendarDate(view.day, new Date());

  return {
    queryFn: async ({ signal }): Promise<CalendarData> =>
      loadCalendar(client, search, signal),
    queryKey: [PAGE_KEY, getCalendarReloadKey(search), day.toDateString()],
    // Each read retries itself; the page only composes them.
    retry: false,
    // A failed load waits for Retry rather than be read again on mounting.
    retryOnMount: false,
  };
}

/** Cancels the page loads nothing shows, but for the page of `queryKey`. */
export function dropHiddenPages(
  client: QueryClient,
  { queryKey }: ReadOptions<CalendarData>,
): void {
  void client.cancelQueries({
    predicate: (query) =>
      query.getObserversCount() === 0 && query.queryHash !== hashKey(queryKey),
    queryKey: [PAGE_KEY],
  });
}

/** Waits for a page, whether it loads or fails; a failure on screen is left to its Retry. */
export async function primeCalendarPage(
  client: QueryClient,
  options: ReadOptions<CalendarData>,
): Promise<void> {
  const query = client.getQueryCache().find({ queryKey: options.queryKey });

  if (query?.state.status !== "error" || query.getObserversCount() === 0) {
    await client.query(options).then(noop, noop);
  }
}

/**
 * The opening view in the database's attributes, none where it has none of them. Its valued attributes are the page's own read.
 */
export async function readOpeningView(
  client: QueryClient,
  search: CalendarSearch,
): Promise<undefined | ViewSearch> {
  const valuedAttributes = await findValuedAttributes(
    client,
    readWindowDays(search),
  );
  const views = listKnownViews(valuedAttributes);

  return views.find(({ id }) => id === OPENING_VIEW_ID)?.search;
}

// 🔏 Private Functions
