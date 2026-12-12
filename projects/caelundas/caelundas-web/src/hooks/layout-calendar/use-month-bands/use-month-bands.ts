import { useCallback, useState } from "react";

import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { UseMonthBandsResult } from "./use-month-bands.types";

// 🧩 Hook

/**
 * Holds the state of the month's bars: each bar's own, and the one every bar takes when the menu sets all of them.
 */
export function useMonthBands(initial: AllDayMode): UseMonthBandsResult {
  // 🪝 Hooks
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
  const setAll = useCallback((next: AllDayMode): void => {
    setAllMode(next);
    setBarModes(new Map());
  }, []);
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
