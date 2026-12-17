import { useCallback } from "react";

import { findEventPage } from "./events-api.utilities";

import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../../../layout-empty/hooks/use-grouped-emptiness/calendar-loader.types";
import type { SettledEmptiness } from "../../use-event-pages.types";
import type { CalendarEventRecord } from "./events-api.types";
import type { UsePageReadersResult } from "./use-page-readers.types";

// 🧩 Hook

/**
 * Gives page readers functions.
 */
export function usePageReaders(): UsePageReadersResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The settled pages' notice, else the load's own.
   */
  const pickEmptiness = useCallback(
    (
      settled: null | SettledEmptiness,
      loaded: Readonly<{
        emptiness: CalendarEmptiness | null;
        following: FollowingPages | null;
      }>,
    ): CalendarEmptiness | null => {
      return loaded.following !== null &&
        settled?.following === loaded.following
        ? settled.emptiness
        : loaded.emptiness;
    },
    [],
  );

  /**
   * Reads remaining pages in turn, reporting each one's events; stops once stale.
   */
  const readFollowingPages = useCallback(
    async (
      following: FollowingPages,
      progress: Readonly<{
        isStale: () => boolean;
        report: (events: CalendarEventRecord[]) => void;
      }>,
    ): Promise<void> => {
      if (following.next > following.count) {
        return;
      }

      // One page at a time keeps the API from being asked for every page at once.
      const page = await findEventPage({
        ...following.query,
        page: { ...following.query.page, page: following.next },
      });

      if (progress.isStale()) {
        return;
      }

      progress.report(page.events);

      return readFollowingPages(
        { ...following, next: following.next + 1 },
        progress,
      );
    },
    [],
  );

  /**
   * A thrown value as an error.
   */
  const toError = useCallback((thrown: unknown): Error => {
    return thrown instanceof Error ? thrown : new Error(String(thrown));
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { pickEmptiness, readFollowingPages, toError };
}
