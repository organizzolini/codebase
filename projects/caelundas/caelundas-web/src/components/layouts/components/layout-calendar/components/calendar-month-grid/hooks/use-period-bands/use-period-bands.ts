import { use, useCallback, useState } from "react";

import { CalendarGroupsContext } from "../../../../layout-calendar.constants";

import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { UsePeriodBandsResult } from "./use-period-bands.types";

// 🧩 Hook

/**
 * Holds the state of a month's or year's bars, by place: each bar's own, and the one the menu sets for all.
 */
export function usePeriodBands(
  initial: AllDayMode,
  places: readonly string[],
  layout?: string,
): UsePeriodBandsResult {
  // 🪝 Hooks
  const { setPlaces } = use(CalendarGroupsContext);
  const [barModes, setBarModes] = useState<ReadonlyMap<string, AllDayMode>>(
    () => new Map(),
  );
  const [allMode, setAllMode] = useState<AllDayMode | undefined>();
  const [linked, setLinked] = useState({ initial, layout });

  // A new state from the link, as from the Display strip, or another layout clears every bar's own.
  if (linked.initial !== initial || linked.layout !== layout) {
    setLinked({ initial, layout });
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
      setPlaces(places, next === "expanded");
      setAllMode(next);
      setBarModes(new Map());
    },
    [places, setPlaces],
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
