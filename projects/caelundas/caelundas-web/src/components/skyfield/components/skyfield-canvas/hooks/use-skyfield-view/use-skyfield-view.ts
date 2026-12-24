import { useMemo } from "react";

import { projectSkyfield, toDiscFrame } from "./skyfield-view.utilities";

import type {
  UseSkyfieldViewProperties,
  UseSkyfieldViewResult,
} from "./use-skyfield-view.types";

// 🧩 Hook

/** Projects the sky, again only when something that moves it changes. */
export function useSkyfieldView(
  properties: Readonly<UseSkyfieldViewProperties>,
): UseSkyfieldViewResult {
  const { drift, frame, scene } = properties;
  const { almanac, bodies, sky } = scene;

  // 🪝 Hooks
  const view = useMemo(
    () =>
      projectSkyfield(
        { almanac, bodies, sky },
        drift ? toDiscFrame(frame) : frame,
      ),
    [almanac, bodies, drift, frame, sky],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { view };
}
