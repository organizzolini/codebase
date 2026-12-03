import { useEffect, useMemo, useState } from "react";

import { NOTHING_FOLLOWED } from "./use-calendar-pages.constants";
import { readFollowingPages } from "./use-calendar-pages.utilities";

import type {
  CalendarPagesSource,
  FollowedPages,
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
              error: error instanceof Error ? error : new Error(String(error)),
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

  if (current?.error !== undefined) {
    throw current.error;
  }

  // 🎁 Result
  return {
    ...loaded,
    events,
    isLoadingMore: following !== null && current?.isDone !== true,
  };
}
