import { useMemo } from "react";

import { useSkyfieldGrid } from "./hooks/use-skyfield-grid/use-skyfield-grid";
import { useSkyfieldStars } from "./hooks/use-skyfield-stars/use-skyfield-stars";

import type {
  UseSkyfieldShapesProperties,
  UseSkyfieldShapesResult,
} from "./use-skyfield-shapes.types";

// 🧩 Hook

/**
 * The sky's shapes, again only when the view or its look changes.
 */
export function useSkyfieldShapes(
  properties: Readonly<UseSkyfieldShapesProperties>,
): UseSkyfieldShapesResult {
  const { bodyShapes, highlight, options, view, wheelShapes } = properties;

  // 🪝 Hooks
  const { shapeFigures, shapeGround } = useSkyfieldGrid();
  const { shapeStars } = useSkyfieldStars();
  const shapes = useMemo(
    () => [
      ...shapeGround(view, options),
      ...wheelShapes,
      ...shapeFigures(view, options, highlight),
      ...shapeStars(view, options),
      ...bodyShapes,
    ],
    [
      bodyShapes,
      highlight,
      options,
      shapeFigures,
      shapeGround,
      shapeStars,
      view,
      wheelShapes,
    ],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { shapes };
}
