import { useCallback, useRef as useReference } from "react";

import { SKYFIELD_HIT_CELL_PIXELS } from "./skyfield-hit-index.constants";
import { buildSkyfieldHitIndex } from "./skyfield-hit-index.utilities";
import { listSkyfieldHitItems } from "./skyfield-hit-items.utilities";

import type {
  SkyfieldHitIndex,
  SkyfieldHitView,
  UseSkyfieldHitIndexResult,
} from "./use-skyfield-hit-index.types";

// 🧩 Hook

/** Indexes the sky on screen for the pointer, only when asked and changed. */
export function useSkyfieldHitIndex(): UseSkyfieldHitIndexResult {
  // 🪝 Hooks
  const cache = useReference<null | {
    index: SkyfieldHitIndex;
    view: SkyfieldHitView;
  }>(null);

  // 🏗 Setup

  // 💪 Handlers
  const readHitIndex = useCallback(
    (view: Readonly<SkyfieldHitView>): SkyfieldHitIndex => {
      const last = cache.current;

      if (
        last?.view.view === view.view &&
        last.view.labels === view.labels &&
        last.view.constellations === view.constellations &&
        last.view.lines === view.lines
      ) {
        return last.index;
      }

      const index = buildSkyfieldHitIndex(
        listSkyfieldHitItems(view.view, view.labels, view),
        SKYFIELD_HIT_CELL_PIXELS,
      );

      cache.current = { index, view };

      return index;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readHitIndex };
}
