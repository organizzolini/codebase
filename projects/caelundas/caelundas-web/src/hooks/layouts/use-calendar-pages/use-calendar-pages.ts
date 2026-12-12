import { useEffect, useMemo, useState } from "react";

import { findEventPage } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { describeEmptiness } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities";

import { NOTHING_FOLLOWED } from "./use-calendar-pages.constants";

import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  CalendarPagesSource,
  FollowedPages,
  SettledEmptiness,
  UseCalendarPagesResult,
} from "./use-calendar-pages.types";

// 🧩 Hook

/** Adds every page read after the load to its events, one at a time; a failed page throws to the error view. */
export function useCalendarPages<TSource extends CalendarPagesSource>(
  loaded: TSource,
): UseCalendarPagesResult<TSource> {
  const { events: first, following } = loaded;

  // 🪝 Hooks
  const [followed, setFollowed] = useState<FollowedPages>(NOTHING_FOLLOWED);
  const [settled, setSettled] = useState<null | SettledEmptiness>(null);

  // 🏗 Setup
  const current = followed.following === following ? followed : undefined;
  const events = useMemo(
    () =>
      current === undefined || following === null
        ? first
        : [...first, ...current.events],
    [current, first, following],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const load = { stale: false };

    if (following !== null) {
      readFollowingPages(following, {
        isStale: () => load.stale,
        report: (more) => {
          setFollowed((previous) => ({
            events:
              previous.following === following
                ? [...previous.events, ...more]
                : more,
            following,
          }));
        },
      })
        .then(() => {
          if (!load.stale) {
            setFollowed((previous) => ({
              events: previous.following === following ? previous.events : [],
              following,
              isDone: true,
            }));
          }
        })
        .catch((error: unknown) => {
          if (!load.stale) {
            setFollowed({
              error: toError(error),
              events: [],
              following,
            });
          }
        });
    }

    return () => {
      load.stale = true;
    };
  }, [following]);

  // The days may hold nothing the first page shows and a later page does, so
  // the notice is read only once every page is in.
  const isDone = current?.isDone === true;

  useEffect(() => {
    const load = { stale: false };

    if (following !== null && isDone) {
      describeEmptiness({ ...following.settle, events })
        .then((emptiness) => {
          if (!load.stale) {
            setSettled({ emptiness, following });
          }
        })
        .catch((error: unknown) => {
          if (!load.stale) {
            setFollowed({ error: toError(error), events: [], following });
          }
        });
    }

    return () => {
      load.stale = true;
    };
  }, [events, following, isDone]);

  if (current?.error !== undefined) {
    throw current.error;
  }

  // 🎁 Result
  return {
    ...loaded,
    emptiness: pickEmptiness(settled, loaded),
    events,
    firstPosition:
      loaded.page === null || loaded.page === undefined
        ? undefined
        : (loaded.page.number - 1) * loaded.page.size + 1,
    isLoadingMore: following !== null && !isDone,
  };
}

// 🔏 Private Functions

/**
 * The notice read for these pages once they settled, else the load's own.
 */
function pickEmptiness(
  settled: null | SettledEmptiness,
  loaded: Readonly<{
    emptiness: CalendarEmptiness | null;
    following: FollowingPages | null;
  }>,
): CalendarEmptiness | null {
  return loaded.following !== null && settled?.following === loaded.following
    ? settled.emptiness
    : loaded.emptiness;
}

/**
 * Reads the pages left in turn, never past the last, reporting each page's events; stops once stale.
 */
async function readFollowingPages(
  following: FollowingPages,
  progress: Readonly<{
    isStale: () => boolean;
    report: (events: CalendarEventRecord[]) => void;
  }>,
): Promise<void> {
  if (following.next > following.count) {
    return;
  }

  // One page at a time keeps the API from being asked for every page at once.
  const page = await findEventPage({
    ...following.query,
    page: { ...following.query.page, number: following.next },
  });

  if (progress.isStale()) {
    return;
  }

  progress.report(page.events);

  return readFollowingPages(
    { ...following, next: following.next + 1 },
    progress,
  );
}

/**
 * A thrown value as an error.
 */
function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}
