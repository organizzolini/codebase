import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import { parseLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import {
  getSkyfieldPlayback,
  subscribeSkyfieldPlaybackFrame,
} from "../use-skyfield/hooks/use-skyfield-playback/skyfield-playback.utilities";
import {
  clampNumber,
  subscribeLiveSkyfieldCamera,
} from "../use-skyfield/skyfield-details.utilities";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  REDUCED_MOTION_QUERY,
} from "../use-skyfield/skyfield.constants";

import {
  findSkyfieldGroups,
  parseCameraMetrics,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
} from "./skyfield-camera.utilities";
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
    }): SkyfieldCameraState => {
      const { search } = state.location;
      const overrides = readSkyfieldOverrides(search);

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
    },
    structuralSharing: true,
  });
  const contentReference = useReference<HTMLDivElement | null>(null);
  const motionReference = useReference<SkyfieldMotionState>({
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
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Re-apply current pose and smoothly glide planets/sidereal angle when a fresh SVG arrives.
  useEffect(() => {
    const shouldAnimate = syncIncomingSky(
      contentReference.current,
      motionReference.current,
      target,
    );

    if (shouldAnimate) {
      startMotionLoop(contentReference, motionReference.current);
    }
  }, [sky, target.active]);

  // Apply instant live camera previews during continuous drag/wheel gestures without waiting for URL commits.
  useEffect(() => {
    const unsubscribeCamera = target.active
      ? subscribeLiveSkyfieldCamera((pose) => {
          motionReference.current.camera = { ...pose, active: true };
          renderMotionFrame(contentReference.current, motionReference.current);
        })
      : undefined;
    const unsubscribePlayback = target.active
      ? subscribeSkyfieldPlaybackFrame(() => {
          if (
            sampleAndApplyPlaybackFrame(
              contentReference.current,
              motionReference.current,
            )
          ) {
            renderMotionFrame(
              contentReference.current,
              motionReference.current,
            );
          }
        })
      : undefined;

    return () => {
      unsubscribeCamera?.();
      unsubscribePlayback?.();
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

/** Reads target `(x, y)` coordinates for all `[data-body]` elements in the SVG. */
function readBodyTargets(
  spinGroup: SVGElement,
): Map<string, SkyfieldBodyPoint> {
  const map = new Map<string, SkyfieldBodyPoint>();

  for (const node of spinGroup.querySelectorAll<SVGElement>("[data-body]")) {
    const slug = node.dataset["body"];
    const x = Number(node.dataset["x"]);
    const y = Number(node.dataset["y"]);

    if (slug !== undefined && Number.isFinite(x) && Number.isFinite(y)) {
      map.set(slug, { x, y });
    }
  }

  return map;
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

/** Clears active animation state when leaving the Skyfield layout. */
function resetMotionState(motion: SkyfieldMotionState): void {
  cancelAnimationFrame(motion.frameId);
  motion.frameId = 0;
  motion.initialized = false;
  motion.appliedAspectTimeMs = undefined;
  motion.lockedRangeStartMs = undefined;
  motion.currentBodies.clear();
  motion.targetBodies.clear();
  motion.currentSidereal = undefined;
  motion.targetSidereal = undefined;
}

/** Seeds newly plotted bodies at their target coordinates while preserving existing animated positions. */
function seedNewBodies(
  motion: SkyfieldMotionState,
  nextBodies: ReadonlyMap<string, SkyfieldBodyPoint>,
): void {
  motion.currentSidereal ??= motion.targetSidereal;

  for (const [slug, point] of nextBodies) {
    if (!motion.currentBodies.has(slug)) {
      motion.currentBodies.set(slug, point);
    }
  }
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

/** Updates aspect polylines and midpoint labels to follow animated celestial bodies. */
function updateAspectElements(
  spinGroup: SVGElement,
  bodies: ReadonlyMap<string, SkyfieldBodyPoint>,
  transformSuffix: string,
): void {
  for (const node of spinGroup.querySelectorAll<SVGElement>(
    "[data-body-a][data-body-b]",
  )) {
    const posA = bodies.get(node.dataset["bodyA"] ?? "");
    const posB = bodies.get(node.dataset["bodyB"] ?? "");

    if (posA === undefined || posB === undefined) {
      continue;
    }

    if (node.tagName.toLowerCase() === "polyline") {
      node.setAttribute(
        "points",
        `${posA.x.toFixed(1)},${posA.y.toFixed(1)} ${posB.x.toFixed(1)},${posB.y.toFixed(1)}`,
      );
    } else {
      const midX = ((posA.x + posB.x) / 2).toFixed(1);
      const midY = ((posA.y + posB.y) / 2).toFixed(1);

      node.setAttribute(
        "transform",
        `translate(${midX} ${midY}) ${transformSuffix}`,
      );
    }
  }
}

/** Keeps body markers and zodiac glyphs upright at their current animated or static positions. */
function updateUprightMarkers(
  spinGroup: SVGElement,
  bodies: ReadonlyMap<string, SkyfieldBodyPoint>,
  transformSuffix: string,
): void {
  for (const marker of spinGroup.querySelectorAll<SVGElement>(
    "[data-skyfield-upright]:not([data-body-a])",
  )) {
    const point = bodies.get(marker.dataset["body"] ?? "");
    const x = point === undefined ? marker.dataset["x"] : point.x.toFixed(1);
    const y = point === undefined ? marker.dataset["y"] : point.y.toFixed(1);

    if (x !== undefined && y !== undefined) {
      marker.setAttribute(
        "transform",
        `translate(${x} ${y}) ${transformSuffix}`,
      );
    }
  }
}
