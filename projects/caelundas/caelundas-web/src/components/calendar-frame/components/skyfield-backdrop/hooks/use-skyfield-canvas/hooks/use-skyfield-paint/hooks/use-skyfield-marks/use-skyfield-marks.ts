import { useEffect, useReducer } from "react";

import { subscribeSkyfieldIcons } from "./skyfield-mark.utilities";

import type { UseSkyfieldMarksResult } from "./use-skyfield-marks.types";

// 🧩 Hook

/** Counts the glyph icons as they arrive, so a sky that left one out repaints. */
export function useSkyfieldMarks(): UseSkyfieldMarksResult {
  // 🪝 Hooks
  const [iconsLoaded, countIconLoad] = useReducer(
    (count: number) => count + 1,
    0,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => subscribeSkyfieldIcons(countIconLoad), []);

  // 🎁 Result
  return { iconsLoaded };
}
