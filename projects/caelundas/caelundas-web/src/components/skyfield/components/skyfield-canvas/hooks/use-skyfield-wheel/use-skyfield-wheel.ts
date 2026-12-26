import { useMemo } from "react";

import { useSkyfieldWheelShapes } from "./hooks/use-skyfield-wheel-shapes/use-skyfield-wheel-shapes";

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
  const { options, symbols, view } = properties;

  // 🪝 Hooks
  const {
    shapeHexadecansAndApsides,
    shapeSeasons,
    shapeSignLabels,
    shapeTicksArcAndSpokes,
  } = useSkyfieldWheelShapes();
  const wheelShapes = useMemo(
    () => [
      ...shapeSignLabels(view, options, symbols),
      ...shapeTicksArcAndSpokes(view, symbols),
      ...shapeSeasons(view),
      ...shapeHexadecansAndApsides(view),
    ],
    [
      options,
      shapeHexadecansAndApsides,
      shapeSeasons,
      shapeSignLabels,
      shapeTicksArcAndSpokes,
      symbols,
      view,
    ],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { wheelShapes };
}
