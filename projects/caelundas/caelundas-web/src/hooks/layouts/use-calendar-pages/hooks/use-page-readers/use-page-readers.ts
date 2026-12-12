import { useCallback } from "react";

import { findEventPage } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { SettledEmptiness } from "../../use-calendar-pages.types";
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
   * The notice read for these pages once they settled, else the load's own.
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
   * Reads the pages left in turn, never past the last, reporting each page's events; stops once stale.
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
