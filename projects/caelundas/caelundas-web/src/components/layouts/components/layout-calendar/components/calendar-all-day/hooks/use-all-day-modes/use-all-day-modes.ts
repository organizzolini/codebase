import { useCallback, useState } from "react";

import { usePlaceMode } from "../../../../hooks/use-place-mode/use-place-mode";

import type { AllDayMode } from "../../calendar-all-day.types";
import type {
  UseAllDayModesProperties,
  UseAllDayModesResult,
} from "./use-all-day-modes.types";

// 🧩 Hook

/**
 * Gives the all-day and All week rows a state each: the link's for the days, and the week's own, which starts as the link's.
 */
export function useAllDayModes(
  properties: Readonly<UseAllDayModesProperties>,
): UseAllDayModesResult {
  const { columns, mode, onModeChange, week } = properties;

  // 🪝 Hooks
  const [weekMode, setWeekMode] = useState(mode);
  const [linked, setLinked] = useState(mode);
  const [asked, setAsked] = useState<AllDayMode | undefined>();
  const askMode = useCallback(
    (next: AllDayMode): void => {
      setAsked(next);
      onModeChange(next);
    },
    [onModeChange],
  );
  const { changeMode: changeDaysMode } = usePlaceMode({
    mode,
    onModeChange: askMode,
    places: columns.map(({ place }) => place),
  });
  const { changeMode: changeWeekMode } = usePlaceMode({
    mode: weekMode,
    onModeChange: setWeekMode,
    // A week still to be read has nothing to open.
    places: week?.groups ? [week.place] : [],
  });

  // A state the days' button did not ask for, as from the Display strip, is for both rows.
  if (linked !== mode) {
    setLinked(mode);
    setAsked(undefined);

    if (mode !== asked) {
      setWeekMode(mode);
    }
  }

  // 🏗 Setup

  // 💪 Handlers
  const setAll = useCallback(
    (next: AllDayMode): void => {
      changeWeekMode(next);
      changeDaysMode(next);
    },
    [changeDaysMode, changeWeekMode],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { changeDaysMode, changeWeekMode, setAll, weekMode };
}
