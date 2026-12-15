import { use, useCallback, useEffect, useMemo } from "react";

import { CalendarGroupsContext } from "../../../components/layouts/layout-calendar/layout-calendar.constants";

import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type {
  UsePlaceModeProperties,
  UsePlaceModeResult,
} from "./use-place-mode.types";

// 🧩 Hook

/**
 * Opens or closes every group of a bar's places when its state changes, each group then opening and closing on its own.
 */
export function usePlaceMode(
  properties: Readonly<UsePlaceModeProperties>,
): UsePlaceModeResult {
  const { mode, onModeChange, places } = properties;

  // 🪝 Hooks
  const { setPlaces } = use(CalendarGroupsContext);

  // 🏗 Setup
  // The same list until the names change, so a render alone opens nothing again.
  const placeKey = places.join("\n");
  const named = useMemo(
    () => (placeKey === "" ? [] : placeKey.split("\n")),
    [placeKey],
  );

  // 💪 Handlers
  const changeMode = useCallback(
    (next: AllDayMode): void => {
      setPlaces(named, next === "expanded");
      onModeChange(next);
    },
    [named, onModeChange, setPlaces],
  );

  // ♻️ Lifecycle
  // A bar that arrives expanded, from a link or another week, opens its places; one with choices of its own keeps them.
  useEffect(() => {
    if (mode === "expanded") {
      setPlaces(named, true, true);
    }
  }, [mode, named, setPlaces]);

  // 🎁 Result
  return { changeMode };
}
