import { use, useCallback, useState } from "react";

import { CalendarGroupsContext } from "../../../components/layouts/layout-calendar/layout-calendar.constants";
import { toPlace } from "../../../components/querying/query-bar/components/query-data/components/data-search/open-places.utilities";

import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { UseMonthBandsResult } from "./use-month-bands.types";

// 🧩 Hook

/**
 * Holds the state of the month's bars: each bar's own, and the one all take, their groups too, when the menu sets them.
 */
export function useMonthBands(
  initial: AllDayMode,
  month: string,
  weeks: ReadonlyMap<string, unknown>,
): UseMonthBandsResult {
  // 🪝 Hooks
  const { setPlaces } = use(CalendarGroupsContext);
  const [barModes, setBarModes] = useState<ReadonlyMap<string, AllDayMode>>(
    () => new Map(),
  );
  const [allMode, setAllMode] = useState<AllDayMode | undefined>();

  // 🏗 Setup

  // 💪 Handlers
  const getBarMode = useCallback(
    (barKey: string): AllDayMode => barModes.get(barKey) ?? allMode ?? initial,
    [allMode, barModes, initial],
  );
  const setAll = useCallback(
    (next: AllDayMode): void => {
      const places = [toPlace("month", month)];

      for (const sunday of weeks.keys()) {
        places.push(toPlace("week", sunday));
      }

      setPlaces(places, next === "expanded");
      setAllMode(next);
      setBarModes(new Map());
    },
    [month, setPlaces, weeks],
  );
  const setBarMode = useCallback(
    (barKey: string) =>
      (next: AllDayMode): void => {
        setBarModes((previous) => new Map(previous).set(barKey, next));
      },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getBarMode, setAll, setBarMode };
}
