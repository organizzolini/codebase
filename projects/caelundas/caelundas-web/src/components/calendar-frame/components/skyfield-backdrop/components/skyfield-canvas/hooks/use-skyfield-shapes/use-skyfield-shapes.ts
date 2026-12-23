import { useMemo } from "react";

import { shapeFigures, shapeGround } from "./skyfield-grid.utilities";
import { shapeStars } from "./skyfield-stars.utilities";

import type {
  UseSkyfieldShapesProperties,
  UseSkyfieldShapesResult,
} from "./use-skyfield-shapes.types";

// 🧩 Hook

/** The sky's shapes, again only when the view or its look changes. */
export function useSkyfieldShapes(
  properties: Readonly<UseSkyfieldShapesProperties>,
): UseSkyfieldShapesResult {
  const { bodyShapes, highlight, style, view, wheelShapes } = properties;

  // 🪝 Hooks
  const shapes = useMemo(
    () => [
      ...shapeGround(view, style),
      ...wheelShapes,
      ...shapeFigures(view, style, highlight),
      ...shapeStars(view, style),
      ...bodyShapes,
    ],
    [bodyShapes, highlight, wheelShapes, style, view],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { shapes };
}
