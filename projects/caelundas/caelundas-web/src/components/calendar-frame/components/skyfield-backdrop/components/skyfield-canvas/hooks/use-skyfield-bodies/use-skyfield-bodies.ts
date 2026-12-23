import { useMemo } from "react";

import { shapeBodies, shapeChords } from "./skyfield-bodies.utilities";

import type {
  UseSkyfieldBodiesProperties,
  UseSkyfieldBodiesResult,
} from "./use-skyfield-bodies.types";

// 🧩 Hook

/** The aspect and eclipse lines, then the bodies over them. */
export function useSkyfieldBodies(
  properties: Readonly<UseSkyfieldBodiesProperties>,
): UseSkyfieldBodiesResult {
  const { almanac, highlight, style, symbols, view } = properties;

  // 🪝 Hooks
  const bodyShapes = useMemo(
    () => [
      ...shapeChords(view, { highlight, style, symbols }),
      ...shapeBodies(view, almanac, symbols),
    ],
    [almanac, highlight, style, symbols, view],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bodyShapes };
}
