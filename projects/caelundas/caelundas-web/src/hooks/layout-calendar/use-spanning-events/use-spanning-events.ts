import {
  useCallback,
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
} from "react";

import { readEveryEvent } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-events.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { useMonth } from "../use-month/use-month";

import { NO_EVENTS } from "./use-spanning-events.constants";
import { toSpanningFilter } from "./use-spanning-events.utilities";

import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
import type { UseSpanningEventsResult } from "./use-spanning-events.types";

// 🧩 Hook

/**
 * Reads the events that run through a whole week of the anchor's month, which its bars draw however few groups are open.
 */
export function useSpanningEvents(
  query: GroupLevelsQuery,
  anchor: Date,
): UseSpanningEventsResult {
  // 🪝 Hooks
  const { getMonthGrid } = useMonth();
  const [error, setError] = useState<Error | null>(null);
  const [events, setEvents] = useState(NO_EVENTS);
  const [attempt, setAttempt] = useState(0);

  // 🏗 Setup
  const { days, filter, grouping, sort } = query;
  const isDisabled = query.disabled === true;
  const asked = useMemo(
    () => ({
      days,
      filter: toSpanningFilter(filter, getMonthGrid(anchor).weeks),
      grouping,
      sort,
    }),
    [anchor, days, filter, getMonthGrid, grouping, sort],
  );
  // The query is made afresh on every render, so what it asks, not its identity, reads again.
  const key = JSON.stringify(asked);
  const latest = useReference({ asked, key });

  // 💪 Handlers
  const read = useCallback(async (): Promise<void> => {
    const current = latest.current;

    try {
      const answered = await readEveryEvent(current.asked, CALENDAR_PAGE_SIZE);

      // An answer to a query already left is not this one's.
      if (latest.current.key === current.key) {
        setError(null);
        setEvents(answered);
      }
    } catch (error_) {
      if (latest.current.key === current.key) {
        setError(error_ instanceof Error ? error_ : new Error(String(error_)));
      }
    }
  }, [latest]);
  const retry = useCallback((): void => {
    setAttempt((previous) => previous + 1);
  }, []);

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = { asked, key };
  });
  useEffect(() => {
    if (!isDisabled) {
      void read();
    }
  }, [attempt, isDisabled, key, read]);

  // 🎁 Result
  return { error, events, retry };
}
