import { useCallback, useRef as useReference } from "react";

import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { MEASURE } from "../../../../../skyfield-canvas/hooks/use-skyfield-wheel/skyfield-wheel.constants";
import { BODY_PIXELS } from "../use-skyfield-hover/use-skyfield-hover.constants";

import { useSkyfieldHitItems } from "./hooks/use-skyfield-hit-items/use-skyfield-hit-items";
import { useSkyfieldHitSearch } from "./hooks/use-skyfield-hit-search/use-skyfield-hit-search";
import { SKYFIELD_HIT_CELL_PIXELS } from "./skyfield-hit-index.constants";

import type {
  SkyfieldBox,
  SkyfieldLabelBox,
  SkyfieldMark,
  SkyfieldShape,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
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
  const { getSkyfieldDetails, getSkyfieldDrawing, getSkyfieldProjection } =
    useSkyfieldStore();
  const { listSkyfieldHitItems } = useSkyfieldHitItems();
  const { buildSkyfieldHitIndex, findSkyfieldHit, readSkyfieldHitTarget } =
    useSkyfieldHitSearch();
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
    [buildSkyfieldHitIndex, listSkyfieldHitItems],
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
    [
      findSkyfieldHit,
      getSkyfieldDetails,
      getSkyfieldDrawing,
      getSkyfieldProjection,
      readHitIndex,
      readSkyfieldHitTarget,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readHit, readHitIndex };
}

// 🔏 Private Functions

/** The box around each clickable mark, on screen. */
function measureLabels(shapes: readonly SkyfieldShape[]): SkyfieldLabelBox[] {
  // One for every call: each new index measures the labels.
  const context = (MEASURE.context ??= document
    .createElement("canvas")
    .getContext("2d"));
  const labels: SkyfieldLabelBox[] = [];

  for (const shape of shapes) {
    if (context && shape.kind === "mark" && shape.key !== undefined) {
      labels.push({ box: measureMark(context, shape), key: shape.key });
    }
  }

  return labels;
}

/** The box around a mark's icons, words and shape, on the screen. */
function measureMark(
  context: CanvasRenderingContext2D,
  { icons, point, reach = 0, scale, texts }: SkyfieldMark,
): SkyfieldBox {
  // Loops, not callbacks: the pointer's call stack is at the depth limit.
  const horizontals: number[] = [];
  const verticals: number[] = [];

  for (const { size, x, y } of icons) {
    horizontals.push(x, x + size);
    verticals.push(y, y + size);
  }

  for (const text of texts) {
    context.font = text.font;
    context.letterSpacing = text.letterSpacing ?? "0px";

    const { width } = context.measureText(text.text);
    const left = text.align === "center" ? text.x - width / 2 : text.x;

    horizontals.push(left, left + width);
    verticals.push(text.y - text.size * 0.85, text.y + text.size * 0.25);
  }

  if (reach > 0) {
    horizontals.push(-reach, reach);
    verticals.push(-reach, reach);
  }

  return {
    bottom: point.y + scale * Math.max(...verticals),
    left: point.x + scale * Math.min(...horizontals),
    right: point.x + scale * Math.max(...horizontals),
    top: point.y + scale * Math.min(...verticals),
  };
}
