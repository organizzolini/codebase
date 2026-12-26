import { useSkyfieldCameraFollow } from "./hooks/use-skyfield-camera-follow/use-skyfield-camera-follow";
import { useSkyfieldCameraRedraw } from "./hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw";
import { useSkyfieldCameraTarget } from "./hooks/use-skyfield-camera-target/use-skyfield-camera-target";
import { useSkyfieldMotion } from "./hooks/use-skyfield-motion/use-skyfield-motion";

import type {
  UseSkyfieldCameraProperties,
  UseSkyfieldCameraResult,
} from "./use-skyfield-camera.types";

// 🧩 Hook

/**
 * Animates the camera, bodies and sidereal turn, publishing each frame the canvas draws.
 */
export function useSkyfieldCamera(
  properties: Readonly<UseSkyfieldCameraProperties>,
): UseSkyfieldCameraResult {
  const { options, sky } = properties;

  // 🪝 Hooks
  const { symbols, target } = useSkyfieldCameraTarget();
  const { motionReference } = useSkyfieldMotion({ target });
  useSkyfieldCameraRedraw({
    motionReference,
    options,
    sky,
    symbols,
    target,
  });
  useSkyfieldCameraFollow({ motionReference, target });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {};
}
