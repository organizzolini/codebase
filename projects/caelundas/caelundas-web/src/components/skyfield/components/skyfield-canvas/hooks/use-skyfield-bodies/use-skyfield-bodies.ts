import { useMemo } from "react";

import { useSkyfieldBodyShapes } from "./hooks/use-skyfield-body-shapes/use-skyfield-body-shapes";

import type {
  UseSkyfieldBodiesProperties,
  UseSkyfieldBodiesResult,
} from "./use-skyfield-bodies.types";

// 🧩 Hook

/**
 * The aspect and eclipse lines, then the bodies over them.
 */
export function useSkyfieldBodies(
  properties: Readonly<UseSkyfieldBodiesProperties>,
): UseSkyfieldBodiesResult {
  const { almanac, highlight, symbols, view } = properties;

  // 🪝 Hooks
  const { shapeBodies, shapeChords } = useSkyfieldBodyShapes();
  const bodyShapes = useMemo(
    () => [
      ...shapeChords(view, { highlight, symbols }),
      ...shapeBodies(view, almanac, symbols),
    ],
    [almanac, highlight, shapeBodies, shapeChords, symbols, view],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bodyShapes };
}
