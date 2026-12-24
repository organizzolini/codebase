import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { parseCalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.utilities";
import { parseLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { subscribeSkyfieldPlaybackFrame } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { clampNumber } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getSkyfieldAlmanac,
  publishSkyfieldCameraPose,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldAlmanac,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import { parseSkyfieldTarget } from "../use-skyfield-target/skyfield-target.utilities";
import {
  DEFAULT_OPTIONS,
  EMPTY_SKYFIELD_ALMANAC,
} from "../use-skyfield/skyfield.constants";

import { prefersReducedMotion } from "./hooks/use-skyfield-motion/skyfield-camera.utilities";
import {
  beginTransition,
  createPlaybackListener,
  renderMotionFrame,
  startMotionLoop,
  syncIncomingSky,
} from "./hooks/use-skyfield-motion/skyfield-motion.utilities";
import { useSkyfieldMotion } from "./hooks/use-skyfield-motion/use-skyfield-motion";
import { useWindowSize } from "./hooks/use-window-size/use-window-size";
import {
  DEFAULT_CENTER_ALTITUDE_OFFSET,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "./use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
} from "../use-skyfield/skyfield.types";
import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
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
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const target = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }): SkyfieldLinkCamera =>
      readTargetCamera(state.location.search, readSkyfieldOverrides),
    structuralSharing: true,
  });
  const symbols = useRouterState({ select: selectCalendarSymbols });
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    getSkyfieldAlmanac,
  );
  const { size } = useWindowSize();
  const { motionReference } = useSkyfieldMotion({ target });

  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  const useSyncEffect =
    typeof document === "undefined" ? useEffect : useLayoutEffect;
  // Before the sky is read, so it follows what the link says now.
  useSyncEffect(() => {
    followLink(motionReference.current, target);
  }, [JSON.stringify(target)]);

  // Redraws what a new almanac, setting, symbol mode or window size changes.
  useSyncEffect(() => {
    const motion = motionReference.current;

    motion.almanac =
      options.interactive && almanac !== EMPTY_SKYFIELD_ALMANAC
        ? almanac
        : undefined;
    motion.options = options;
    motion.symbols = symbols;
    motion.viewport = size;
    renderMotionFrame(motion);
    // The backdrop drifts by the settings and size it was just given.
    if (!options.interactive) {
      startMotionLoop(motion);
    }
  }, [almanac, options, size, symbols]);

  useSyncEffect(() => {
    const motion = motionReference.current;

    beginTransition(motion, sky);

    const animates = syncIncomingSky(sky, motion, target);

    renderMotionFrame(motion);
    if (animates || motion.transition !== undefined) {
      startMotionLoop(motion);
    }
  }, [sky, target.active]);

  // Apply instant live camera previews and playback frames without waiting for URL commits.
  useEffect(() => {
    const motion = motionReference.current;
    const offCamera = target.active
      ? subscribeLiveSkyfieldCamera((pose, gesture) => {
          applyLivePose(motion, pose, gesture);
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
  pose: Readonly<SkyfieldCameraPose>,
  gesture: SkyfieldCameraGesture | undefined,
): void {
  // Resumed after a release the link never saw, at the target's own zoom.
  if (gesture === "follow") {
    motion.focusZoom = undefined;
    motion.released = false;

    return;
  }

  if (gesture === "zoom" && motion.focus !== undefined && !motion.released) {
    const zoom = clampNumber(pose.zoom, MINIMUM_ZOOM, MAXIMUM_ZOOM);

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

/** Hands the motion what the link asks to follow, letting go of an earlier release. */
function followLink(
  motion: SkyfieldMotionState,
  link: Readonly<SkyfieldLinkCamera>,
): void {
  const focus = link.active ? parseSkyfieldTarget(link.focus) : undefined;

  // The same target keeps its last framing, so playback carries straight on.
  if (JSON.stringify(focus) !== JSON.stringify(motion.focus)) {
    motion.followPose = undefined;
  }

  motion.focus = focus;
  motion.focusZoom = link.focusZoom;
  motion.released = false;
}

/** Reads the target Skyfield camera pose from router search parameters. */
function readTargetCamera(
  search: Readonly<Record<string, unknown>>,
  readOverrides: (parameters: Readonly<Record<string, unknown>>) => {
    bottomAltitudeDegrees: number;
    longitudeDegrees: number;
    verticalFieldOfViewDegrees: number;
  },
): SkyfieldLinkCamera {
  const overrides = readOverrides(search);
  const focus = search["skyfield.focus"];
  const zoom = clampNumber(
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      overrides.verticalFieldOfViewDegrees,
    MINIMUM_ZOOM,
    MAXIMUM_ZOOM,
  );

  return {
    active: parseLayoutName(search["layout"]) === "skyfield",
    altitudeDegrees:
      overrides.bottomAltitudeDegrees + DEFAULT_CENTER_ALTITUDE_OFFSET,
    focus: typeof focus === "string" ? focus : undefined,
    focusZoom: typeof search["skyfield.vFov"] === "number" ? zoom : undefined,
    longitudeDegrees: overrides.longitudeDegrees,
    zoom,
  };
}

/** Reads the active calendar symbol mode (`"glyphs"` or `"emojis"`) from router state. */
function selectCalendarSymbols(state: {
  location: { search: Readonly<Record<string, unknown>> };
}): CalendarSymbols {
  return (
    parseCalendarSymbols(state.location.search["layout.symbols"]) ??
    DEFAULT_CALENDAR_SYMBOLS
  );
}
