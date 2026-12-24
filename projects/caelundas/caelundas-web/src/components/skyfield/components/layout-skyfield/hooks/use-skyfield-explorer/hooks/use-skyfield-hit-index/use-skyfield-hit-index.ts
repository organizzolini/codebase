import { useCallback, useRef as useReference } from "react";

import {
  getSkyfieldDetails,
  getSkyfieldDrawing,
  getSkyfieldProjection,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { measureLabels } from "../../../../../skyfield-canvas/hooks/use-skyfield-wheel/skyfield-wheel.utilities";
import { BODY_PIXELS } from "../use-skyfield-hover/use-skyfield-hover.constants";

import { SKYFIELD_HIT_CELL_PIXELS } from "./skyfield-hit-index.constants";
import {
  buildSkyfieldHitIndex,
  findSkyfieldHit,
  readSkyfieldHitTarget,
} from "./skyfield-hit-index.utilities";
import { listSkyfieldHitItems } from "./skyfield-hit-items.utilities";

import type {
  SkyfieldHitIndex,
  SkyfieldHitView,
  SkyfieldPointedHit,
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
        last.view.wheelShapes === view.wheelShapes &&
        last.view.constellations === view.constellations &&
        last.view.lines === view.lines
      ) {
        return last.index;
      }

      const index = buildSkyfieldHitIndex(
        listSkyfieldHitItems(view.view, measureLabels(view.wheelShapes), view),
        SKYFIELD_HIT_CELL_PIXELS,
      );

      cache.current = { index, view };

      return index;
    },
    [],
  );

  const readHit = useCallback(
    (x: number, y: number): SkyfieldPointedHit | undefined => {
      const projection = getSkyfieldProjection();

      if (projection === undefined) {
        return undefined;
      }

      const origin = projection.canvas.getBoundingClientRect();
      const index = readHitIndex({
        constellations: getSkyfieldDetails().constellations,
        lines: getSkyfieldDrawing()?.options.lines ?? true,
        view: projection.view,
        wheelShapes: projection.wheelShapes,
      });
      const item = findSkyfieldHit(
        index,
        { x: x - origin.left, y: y - origin.top },
        BODY_PIXELS,
      );

      return item && { item, origin, target: readSkyfieldHitTarget(item) };
    },
    [readHitIndex],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readHit, readHitIndex };
}
