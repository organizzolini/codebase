import { useSyncExternalStore } from "react";

import {
  readSkyfieldIconLoads,
  subscribeSkyfieldIcons,
} from "./skyfield-mark.utilities";

import type { UseSkyfieldMarksResult } from "./use-skyfield-marks.types";

// 🧩 Hook

/** Counts the glyph icons as they arrive, so a sky that left one out repaints. */
export function useSkyfieldMarks(): UseSkyfieldMarksResult {
  // 🪝 Hooks
  // Re-read on subscribing, so a load after the first paint is still seen.
  const iconsLoaded = useSyncExternalStore(
    subscribeSkyfieldIcons,
    readSkyfieldIconLoads,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { iconsLoaded };
}
