import { useMemo } from "react";

import {
  shapeHexadecansAndApsides,
  shapeSeasons,
  shapeSignLabels,
  shapeTicksArcAndSpokes,
} from "./skyfield-wheel.utilities";

import type {
  UseSkyfieldWheelProperties,
  UseSkyfieldWheelResult,
} from "./use-skyfield-wheel.types";

// 🧩 Hook

/**
 * The sign glyphs and the wheel of the year, apart from the rest so a hover
 * neither redraws nor moves a label.
 */
export function useSkyfieldWheel(
  properties: Readonly<UseSkyfieldWheelProperties>,
): UseSkyfieldWheelResult {
  const { style, symbols, view } = properties;

  // 🪝 Hooks
  const wheelShapes = useMemo(
    () => [
      ...shapeSignLabels(view, style, symbols),
      ...shapeTicksArcAndSpokes(view, style, symbols),
      ...shapeSeasons(view),
      ...shapeHexadecansAndApsides(view, style),
    ],
    [style, symbols, view],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { wheelShapes };
}
