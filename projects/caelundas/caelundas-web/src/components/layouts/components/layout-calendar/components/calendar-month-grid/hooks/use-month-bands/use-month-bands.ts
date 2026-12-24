import { use, useCallback, useState } from "react";

import { toPlace } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";

import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { UseMonthBandsResult } from "./use-month-bands.types";

// 🧩 Hook

/**
 * Holds the state of the month's bars: each bar's own, and the one all take, their groups too, when the menu sets them.
 */
export function useMonthBands(
  initial: AllDayMode,
  month: string,
  weeks: readonly (readonly string[])[],
): UseMonthBandsResult {
  // 🪝 Hooks
  const { setPlaces } = use(CalendarGroupsContext);
  const [barModes, setBarModes] = useState<ReadonlyMap<string, AllDayMode>>(
    () => new Map(),
  );
  const [allMode, setAllMode] = useState<AllDayMode | undefined>();
  const [linked, setLinked] = useState(initial);

  // A new state from the link, as from the Display strip, clears every bar's own.
  if (linked !== initial) {
    setLinked(initial);
    setAllMode(undefined);
    setBarModes(new Map());
  }

  // 🏗 Setup

  // 💪 Handlers
  const getBarMode = useCallback(
    (barKey: string): AllDayMode => barModes.get(barKey) ?? allMode ?? initial,
    [allMode, barModes, initial],
  );
  const setAll = useCallback(
    (next: AllDayMode): void => {
      const places = [toPlace("month", month)];

      for (const [sunday = ""] of weeks) {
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
