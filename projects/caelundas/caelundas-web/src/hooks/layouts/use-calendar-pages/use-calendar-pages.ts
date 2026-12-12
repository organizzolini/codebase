import { useEffect, useMemo, useState } from "react";

import { describeEmptiness } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities";

import { usePageReaders } from "./hooks/use-page-readers/use-page-readers";
import { NOTHING_FOLLOWED } from "./use-calendar-pages.constants";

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
  const { pickEmptiness, readFollowingPages, toError } = usePageReaders();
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
