import { useMemo } from "react";

import {
  shapeApsides,
  shapeSeasons,
  shapeSignLabels,
  shapeSpokes,
} from "./skyfield-wheel.utilities";

import type {
  UseSkyfieldLabelsProperties,
  UseSkyfieldLabelsResult,
} from "./use-skyfield-labels.types";

// 🧩 Hook

/**
 * The sign glyphs and the wheel of the year, apart from the rest so a hover
 * neither redraws nor moves a label.
 */
export function useSkyfieldLabels(
  properties: Readonly<UseSkyfieldLabelsProperties>,
): UseSkyfieldLabelsResult {
  const { style, symbols, view } = properties;

  // 🪝 Hooks
  const labelShapes = useMemo(
    () => [
      ...shapeSignLabels(view, style, symbols),
      ...shapeSpokes(view, style, symbols),
      ...shapeSeasons(view),
      ...shapeApsides(view, style),
    ],
    [style, symbols, view],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { labelShapes };
}
