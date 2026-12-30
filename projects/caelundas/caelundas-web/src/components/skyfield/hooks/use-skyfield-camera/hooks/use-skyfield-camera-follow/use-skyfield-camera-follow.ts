import { useEffect } from "react";

import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { DEFAULT_OPTIONS } from "../../../use-skyfield/skyfield.constants";
import {
  MAXIMUM_ZOOM,
  MINIMUM_ZOOMS,
} from "../../use-skyfield-camera.constants";
import { useSkyfieldEasing } from "../use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing";

import type { UseSkyfieldGeometryResult } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type {
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
} from "../../../use-skyfield/skyfield.types";
import type { SkyfieldMotionState } from "../../use-skyfield-camera.types";
import type {
  SkyfieldFollowParameters,
  UseSkyfieldCameraFollowResult,
} from "./use-skyfield-camera-follow.types";

// 🧩 Hook

/**
 * Moves the camera with live previews, playback frames and the link's pose.
 */
export function useSkyfieldCameraFollow(
  parameters: Readonly<SkyfieldFollowParameters>,
): UseSkyfieldCameraFollowResult {
  const {
    createPlaybackListener,
    motionReference,
    renderMotionFrame,
    startMotionLoop,
    target,
  } = parameters;

  // 🪝 Hooks
  const { clampNumber } = useSkyfieldGeometry();
  const { publishSkyfieldCameraPose, subscribeLiveSkyfieldCamera } =
    useSkyfieldStore();
  const { subscribeSkyfieldPlaybackFrame } = useSkyfieldPlayback();
  const { prefersReducedMotion } = useSkyfieldEasing();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Apply instant live camera previews and playback frames without waiting for URL commits.
  useEffect(() => {
    const motion = motionReference.current;
    const offCamera = target.active
      ? subscribeLiveSkyfieldCamera((pose, gesture) => {
          applyLivePose(motion, { gesture, pose }, clampNumber);
          renderMotionFrame(motion);
          if (gesture === "follow") {
            startMotionLoop(motion);
          }
        })
      : undefined;
    const offPlayback = target.active
      ? subscribeSkyfieldPlaybackFrame(createPlaybackListener(motion))
      : undefined;

    return () => {
      offCamera?.();
      offPlayback?.();
      // A pose left behind would be written by a later link change.
      publishSkyfieldCameraPose();
    };
  }, [target.active]);

  // Smoothly ease current camera toward target whenever altitude, longitude, or zoom changes.
  useEffect(() => {
    const motion = motionReference.current;

    motion.targetCamera = target;

    // A followed view is framed by the loop, which jumps under reduced motion.
    if (target.active && !motion.focus && prefersReducedMotion()) {
      motion.camera = target;
      renderMotionFrame(motion);
    } else {
      startMotionLoop(motion);
    }

    return () => {
      cancelAnimationFrame(motion.frameId);
      motion.frameId = 0;
    };
  }, [JSON.stringify(target)]);

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

/** A live preview: a zoom stays on the target, "follow" resumes it, anything else lets go. */
function applyLivePose(
  motion: SkyfieldMotionState,
  {
    gesture,
    pose,
  }: Readonly<{
    gesture: SkyfieldCameraGesture | undefined;
    pose: Readonly<SkyfieldCameraPose>;
  }>,
  clampNumber: UseSkyfieldGeometryResult["clampNumber"],
): void {
  // Resumed after a release the link never saw, at the target's own zoom.
  if (gesture === "follow") {
    motion.focusZoom = undefined;
    motion.released = false;

    return;
  }

  if (gesture === "zoom" && motion.focus !== undefined && !motion.released) {
    const { projection } = motion.options ?? DEFAULT_OPTIONS;
    const zoom = clampNumber(
      pose.zoom,
      MINIMUM_ZOOMS[SKYFIELD_PROJECTION_FAMILIES[projection]],
      MAXIMUM_ZOOM,
    );

    motion.focusZoom = zoom;
    motion.camera = { ...motion.camera, zoom };
    motion.targetCamera = { ...motion.targetCamera, zoom };
    motion.followPose = motion.followPose && { ...motion.followPose, zoom };

    return;
  }

  motion.followPose = undefined;
  motion.released = true;
  motion.camera = { ...pose, active: true };
  motion.targetCamera = motion.camera;
}
