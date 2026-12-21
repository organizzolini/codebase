import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useLayoutEffect,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { parseCalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.utilities";
import { parseLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { applySkyfieldAlmanacSvg } from "../../components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities";
import {
  getSkyfieldPlayback,
  subscribeSkyfieldPlaybackFrame,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { clampNumber } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getEmptySkyfieldDetails,
  getSkyfieldAlmanac,
  getSkyfieldDetails,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldAlmanac,
  subscribeSkyfieldDetails,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  EMPTY_SKYFIELD_ALMANAC,
  REDUCED_MOTION_QUERY,
} from "../use-skyfield/skyfield.constants";

import {
  computeUprightSuffix,
  findSkyfieldGroups,
  parseCameraMetrics,
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
  updateAspectElements,
  updateUprightMarkers,
} from "./skyfield-camera.utilities";
import { applySkyfieldSymbolMode } from "./skyfield-symbols.utilities";
import {
  BODY_MOTION_DAMPING_RATE,
  BODY_SETTLE_PIXELS,
  CAMERA_DAMPING_RATE,
  DEFAULT_CENTER_ALTITUDE_OFFSET,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
  RADIANS_PER_DEGREE,
  SETTLE_EPSILON,
} from "./use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldBodyPoint,
  SkyfieldCameraState,
  SkyfieldMotionState,
  UseSkyfieldCameraProperties,
  UseSkyfieldCameraResult,
} from "./use-skyfield-camera.types";

// 🧩 Hook

/**
 * Smoothly animates the full-dome SVG camera, celestial bodies, aspect lines, and sidereal rotation.
 */
export function useSkyfieldCamera(
  properties: Readonly<UseSkyfieldCameraProperties>,
): UseSkyfieldCameraResult {
  const { sky } = properties;

  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const target = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }): SkyfieldCameraState =>
      readTargetCamera(state.location.search, readSkyfieldOverrides),
    structuralSharing: true,
  });
  const symbols = useRouterState({ select: selectCalendarSymbols });
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    getSkyfieldAlmanac,
  );
  const details = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const contentReference = useReference<HTMLDivElement | null>(null);
  const motionReference = useReference<SkyfieldMotionState>(
    createInitialMotionState(target),
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Re-apply pose on new SVGs, sync glyph/emoji mode on mode changes, and reconcile almanac layers in place.
  const useSyncEffect =
    typeof document === "undefined" ? useEffect : useLayoutEffect;

  useSyncEffect(() => {
    if (
      syncIncomingSky(contentReference.current, motionReference.current, target)
    ) {
      startMotionLoop(contentReference, motionReference.current);
    }
  }, [sky, target.active]);

  useSyncEffect(() => {
    const groups = target.active
      ? findSkyfieldGroups(contentReference.current)
      : undefined;

    if (groups !== undefined) {
      applySkyfieldSymbolMode(groups.svg, groups.spinGroup, symbols);
    }
  }, [sky, symbols, target.active]);

  useSyncEffect(() => {
    const groups = target.active
      ? findSkyfieldGroups(contentReference.current)
      : undefined;

    if (groups !== undefined && almanac !== EMPTY_SKYFIELD_ALMANAC) {
      applySkyfieldAlmanacSvg(groups.spinGroup, {
        almanac,
        bodies: motionReference.current.currentBodies,
        bodyDetails: details.bodies,
        symbols,
        transformSuffix: computeUprightSuffix(
          groups.spinGroup,
          motionReference.current,
        ),
      });
    }
  }, [almanac, details.bodies, sky, symbols, target.active]);

  // Apply instant live camera previews and playback frames without waiting for URL commits.
  useEffect(() => {
    const motion = motionReference.current;
    const offCamera = target.active
      ? subscribeLiveSkyfieldCamera((pose) => {
          motion.camera = { ...pose, active: true };
          renderMotionFrame(contentReference.current, motion);
        })
      : undefined;
    const offPlayback = target.active
      ? subscribeSkyfieldPlaybackFrame(() => {
          if (sampleAndApplyPlaybackFrame(contentReference.current, motion)) {
            renderMotionFrame(contentReference.current, motion);
          }
        })
      : undefined;

    return () => {
      offCamera?.();
      offPlayback?.();
    };
  }, [target.active]);

  // Smoothly ease current camera toward target whenever altitude, longitude, or zoom changes.
  useEffect(() => {
    const motion = motionReference.current;

    motion.targetCamera = target;

    if (target.active) {
      if (prefersReducedMotion()) {
        motion.camera = target;
        renderMotionFrame(contentReference.current, motion);
      } else {
        startMotionLoop(contentReference, motion);
      }
    }

    return () => {
      cancelAnimationFrame(motion.frameId);
      motion.frameId = 0;
    };
  }, [
    target.active,
    target.altitudeDegrees,
    target.longitudeDegrees,
    target.zoom,
  ]);

  // 🎁 Result
  return { contentRef: contentReference };
}

// 🔏 Private Functions

/** Advances animated body coordinates one damped step and reports whether all have settled. */
function advanceBodies(motion: SkyfieldMotionState, alpha: number): boolean {
  let settled = true;

  for (const [slug, goal] of motion.targetBodies) {
    const current = motion.currentBodies.get(slug) ?? goal;
    const dx = goal.x - current.x;
    const dy = goal.y - current.y;

    if (Math.hypot(dx, dy) < BODY_SETTLE_PIXELS) {
      motion.currentBodies.set(slug, goal);
    } else {
      motion.currentBodies.set(slug, {
        x: current.x + dx * alpha,
        y: current.y + dy * alpha,
      });
      settled = false;
    }
  }

  return settled;
}

/** Advances sidereal rotation one damped step along the shortest arc and reports whether settled. */
function advanceSidereal(motion: SkyfieldMotionState, alpha: number): boolean {
  const { currentSidereal, targetSidereal } = motion;

  if (currentSidereal === undefined || targetSidereal === undefined) {
    return true;
  }

  const delta = shortestAngleDelta(currentSidereal, targetSidereal);

  if (Math.abs(delta) < SETTLE_EPSILON) {
    motion.currentSidereal = targetSidereal;

    return true;
  }

  motion.currentSidereal = currentSidereal + delta * alpha;

  return false;
}

/** Applies either an immediate snap or seeded transition when a fresh sky SVG mounts; returns whether to animate. */
function applyIncomingTargets(
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  const snap = !motion.initialized || prefersReducedMotion();

  if (snap) {
    motion.camera = target;
    motion.currentSidereal = motion.targetSidereal;
    motion.currentBodies = new Map(motion.targetBodies);
    motion.initialized = true;
  } else {
    seedNewBodies(motion, motion.targetBodies);
  }

  return !snap;
}

/** Creates the initial mutable camera and body motion state for `useSkyfieldCamera`. */
function createInitialMotionState(
  target: Readonly<SkyfieldCameraState>,
): SkyfieldMotionState {
  return {
    appliedAspectTimeMs: undefined,
    camera: target,
    currentBodies: new Map(),
    currentSidereal: undefined,
    frameId: 0,
    initialized: false,
    lockedRangeStartMs: undefined,
    targetBodies: new Map(),
    targetCamera: target,
    targetSidereal: undefined,
  };
}

/** Moves camera state one damped step toward the target, wrapping longitude along the shortest arc. */
function interpolateCamera(
  current: Readonly<SkyfieldCameraState>,
  target: Readonly<SkyfieldCameraState>,
  alpha: number,
): SkyfieldCameraState {
  const deltaLon = shortestAngleDelta(
    current.longitudeDegrees,
    target.longitudeDegrees,
  );
  const nextLogZoom =
    Math.log(current.zoom) +
    (Math.log(target.zoom) - Math.log(current.zoom)) * alpha;

  return {
    active: target.active,
    altitudeDegrees:
      current.altitudeDegrees +
      (target.altitudeDegrees - current.altitudeDegrees) * alpha,
    longitudeDegrees: current.longitudeDegrees + deltaLon * alpha,
    zoom: Math.exp(nextLogZoom),
  };
}

/** Whether current camera state has settled close enough to the target to stop animating. */
function isCameraSettled(
  current: Readonly<SkyfieldCameraState>,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  return (
    Math.abs(target.altitudeDegrees - current.altitudeDegrees) <
      SETTLE_EPSILON &&
    Math.abs(
      shortestAngleDelta(current.longitudeDegrees, target.longitudeDegrees),
    ) < SETTLE_EPSILON &&
    Math.abs(Math.log(target.zoom) - Math.log(current.zoom)) < SETTLE_EPSILON
  );
}

/** Whether the user prefers reduced motion. */
function prefersReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Reads the target Skyfield camera pose from router search parameters. */
function readTargetCamera(
  search: Readonly<Record<string, unknown>>,
  readOverrides: (parameters: Readonly<Record<string, unknown>>) => {
    bottomAltitudeDegrees: number;
    longitudeDegrees: number;
    verticalFieldOfViewDegrees: number;
  },
): SkyfieldCameraState {
  const overrides = readOverrides(search);

  return {
    active: parseLayoutName(search["layout"]) === "skyfield",
    altitudeDegrees:
      overrides.bottomAltitudeDegrees + DEFAULT_CENTER_ALTITUDE_OFFSET,
    longitudeDegrees: overrides.longitudeDegrees,
    zoom: clampNumber(
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
        overrides.verticalFieldOfViewDegrees,
      MINIMUM_ZOOM,
      MAXIMUM_ZOOM,
    ),
  };
}

/** Writes current camera, sidereal rotation, body positions, and aspect lines onto the SVG. */
function renderMotionFrame(
  container: HTMLDivElement | null,
  motion: Readonly<SkyfieldMotionState>,
): void {
  const groups = findSkyfieldGroups(container);
  const metrics =
    groups === undefined
      ? undefined
      : parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup);

  if (groups === undefined || metrics === undefined) {
    return;
  }

  const { altitudeDegrees, longitudeDegrees, zoom } = motion.camera;
  const displayedSidereal = motion.currentSidereal ?? metrics.baseSidereal;
  const radiusCenter =
    metrics.referenceScale *
    Math.tan(((90 - altitudeDegrees) * RADIANS_PER_DEGREE) / 2);
  const spinDegrees = -(
    displayedSidereal +
    (longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
  );
  const transformSuffix = `rotate(${(-spinDegrees).toFixed(3)}) scale(${Math.min(2.4, Math.max(0.45, 1 / zoom)).toFixed(3)})`;

  groups.cameraGroup.setAttribute(
    "transform",
    `translate(${(metrics.width / 2).toFixed(2)} ${(metrics.height / 2 - zoom * radiusCenter).toFixed(2)}) scale(${zoom.toFixed(4)})`,
  );
  groups.spinGroup.dataset["skyfieldDisplayLst"] = displayedSidereal.toFixed(3);
  groups.spinGroup.setAttribute(
    "transform",
    `rotate(${spinDegrees.toFixed(3)})`,
  );
  updateAspectElements(groups.spinGroup, motion.currentBodies, transformSuffix);
  updateUprightMarkers(groups.spinGroup, motion.currentBodies, transformSuffix);
}

/** Seeds newly plotted bodies at their target coordinates and prunes bodies removed by filters. */
function seedNewBodies(
  motion: SkyfieldMotionState,
  nextBodies: ReadonlyMap<string, SkyfieldBodyPoint>,
): void {
  motion.currentSidereal ??= motion.targetSidereal;

  for (const slug of motion.currentBodies.keys()) {
    if (!nextBodies.has(slug)) {
      motion.currentBodies.delete(slug);
    }
  }

  for (const [slug, point] of nextBodies) {
    if (!motion.currentBodies.has(slug)) {
      motion.currentBodies.set(slug, point);
    }
  }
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

/** Shortest signed angle difference from `from` to `to`, in (-180, 180]. */
function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
}

/** Starts or continues the unified 60fps animation loop until camera, bodies, and sidereal angle settle. */
function startMotionLoop(
  contentReference: Readonly<{ current: HTMLDivElement | null }>,
  motion: SkyfieldMotionState,
): void {
  if (motion.frameId !== 0) {
    return;
  }

  let lastTimestamp = performance.now();

  const step = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));

    lastTimestamp = now;

    const cameraAlpha = 1 - Math.exp(-CAMERA_DAMPING_RATE * dt);
    const bodyAlpha = 1 - Math.exp(-BODY_MOTION_DAMPING_RATE * dt);
    const nextCamera = interpolateCamera(
      motion.camera,
      motion.targetCamera,
      cameraAlpha,
    );
    const cameraDone = isCameraSettled(nextCamera, motion.targetCamera);

    motion.camera = cameraDone ? motion.targetCamera : nextCamera;

    const siderealDone = advanceSidereal(motion, bodyAlpha);
    const bodiesDone = advanceBodies(motion, bodyAlpha);

    renderMotionFrame(contentReference.current, motion);
    motion.frameId =
      cameraDone && siderealDone && bodiesDone
        ? 0
        : requestAnimationFrame(step);
  };

  motion.frameId = requestAnimationFrame(step);
}

/** Synchronizes newly arrived SVG targets and locks sky orientation during range playback. */
function syncIncomingSky(
  container: HTMLDivElement | null,
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  if (!target.active) {
    resetMotionState(motion);

    return false;
  }

  const spinGroup = container?.querySelector("[data-skyfield-spin]");

  if (!(spinGroup instanceof SVGElement)) {
    return false;
  }

  const playback = getSkyfieldPlayback();

  motion.appliedAspectTimeMs = undefined;
  motion.targetBodies = readBodyTargets(spinGroup);

  if (!shouldLockSidereal(motion, playback)) {
    const nextSidereal = Number(spinGroup.dataset["skyfieldLst"]);

    motion.lockedRangeStartMs = playback.rangeStartMs;
    motion.targetSidereal = Number.isFinite(nextSidereal)
      ? nextSidereal
      : undefined;
  }

  const shouldAnimate = applyIncomingTargets(motion, target);

  renderMotionFrame(container, motion);

  return shouldAnimate && !playback.playing;
}
