import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import { parseLayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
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
  CAMERA_DAMPING_RATE,
  DEFAULT_CENTER_ALTITUDE_OFFSET,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
  RADIANS_PER_DEGREE,
  SETTLE_EPSILON,
} from "./use-skyfield-camera.constants";

import type {
  SkyfieldCameraState,
  UseSkyfieldCameraProperties,
  UseSkyfieldCameraResult,
} from "./use-skyfield-camera.types";

// 🧩 Hook

/**
 * Smoothly animates the full-dome SVG camera when altitude, longitude, or zoom changes.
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
  const currentReference = useReference<SkyfieldCameraState>(target);
  const initializedReference = useReference(false);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Re-apply the current camera pose whenever a fresh SVG arrives so it never flashes back to default.
  useEffect(() => {
    if (!target.active) {
      initializedReference.current = false;

      return;
    }

    if (!initializedReference.current) {
      currentReference.current = target;
      initializedReference.current = true;
    }

    applyCameraPose(contentReference.current, currentReference.current);
  }, [sky, target.active]);

  // Apply instant live camera previews during continuous drag/wheel gestures without waiting for URL commits.
  useEffect(() => {
    const unsubscribe = target.active
      ? subscribeLiveSkyfieldCamera((pose) => {
          currentReference.current = { ...pose, active: true };
          applyCameraPose(contentReference.current, currentReference.current);
        })
      : undefined;

    return () => {
      unsubscribe?.();
    };
  }, [target.active]);

  // Smoothly ease current camera toward target whenever altitude, longitude, or zoom changes.
  useEffect(() => {
    let frameId = 0;

    if (target.active && prefersReducedMotion()) {
      currentReference.current = target;
      applyCameraPose(contentReference.current, target);
    } else if (target.active) {
      let lastTimestamp = performance.now();

      const step = (now: number): void => {
        const dt = Math.min(
          0.05,
          Math.max(0.001, (now - lastTimestamp) / 1000),
        );

        lastTimestamp = now;

        const alpha = 1 - Math.exp(-CAMERA_DAMPING_RATE * dt);
        const next = interpolateCamera(currentReference.current, target, alpha);

        currentReference.current = next;
        applyCameraPose(contentReference.current, next);

        if (isSettled(next, target)) {
          currentReference.current = target;
          applyCameraPose(contentReference.current, target);
        } else {
          frameId = requestAnimationFrame(step);
        }
      };

      frameId = requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(frameId);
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

/** Writes the camera translation, scale, and rotation directly onto the full-dome SVG groups. */
function applyCameraPose(
  container: HTMLDivElement | null,
  pose: Readonly<SkyfieldCameraState>,
): void {
  const svg = container?.querySelector("svg");
  const cameraGroup = svg?.querySelector("[data-skyfield-camera]");
  const spinGroup = svg?.querySelector("[data-skyfield-spin]");

  if (
    !(svg instanceof SVGSVGElement) ||
    !(cameraGroup instanceof SVGElement) ||
    !(spinGroup instanceof SVGElement)
  ) {
    return;
  }

  const metrics = parseCameraMetrics(svg, cameraGroup, spinGroup);

  if (metrics === undefined) {
    return;
  }

  const polarDegrees = 90 - pose.altitudeDegrees;
  const radiusCenter =
    metrics.referenceScale * Math.tan((polarDegrees * RADIANS_PER_DEGREE) / 2);
  const cx = metrics.width / 2;
  const cy = metrics.height / 2 - pose.zoom * radiusCenter;
  const spinDegrees = -(
    metrics.baseSidereal +
    (pose.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
  );

  cameraGroup.setAttribute(
    "transform",
    `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${pose.zoom.toFixed(4)})`,
  );
  spinGroup.setAttribute("transform", `rotate(${spinDegrees.toFixed(3)})`);
  updateUprightMarkers(spinGroup, spinDegrees, pose.zoom);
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
function isSettled(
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

/** Parses numeric scale, sidereal angle, and viewBox dimensions from SVG elements. */
function parseCameraMetrics(
  svg: SVGSVGElement,
  cameraGroup: SVGElement,
  spinGroup: SVGElement,
):
  | undefined
  | {
      baseSidereal: number;
      cameraGroup: SVGElement;
      height: number;
      referenceScale: number;
      spinGroup: SVGElement;
      width: number;
    } {
  const referenceScale = Number(cameraGroup.dataset["skyfieldScale"]);
  const baseSidereal = Number(spinGroup.dataset["skyfieldLst"]);
  const viewBox = (svg.getAttribute("viewBox") ?? "").split(/\s+/u).map(Number);
  const width = viewBox[2] ?? 0;
  const height = viewBox[3] ?? 0;

  if (
    !Number.isFinite(referenceScale) ||
    !Number.isFinite(baseSidereal) ||
    width <= 0 ||
    height <= 0
  ) {
    return undefined;
  }

  return {
    baseSidereal,
    cameraGroup,
    height,
    referenceScale,
    spinGroup,
    width,
  };
}

/** Whether the user prefers reduced motion. */
function prefersReducedMotion(): boolean {
  return (
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

/** Shortest signed angle difference from `from` to `to`, in (-180, 180]. */
function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
}

/** Keeps body labels, zodiac glyphs, and aspect angles upright and legibly sized across zoom and rotation. */
function updateUprightMarkers(
  spinGroup: SVGElement,
  spinDegrees: number,
  zoom: number,
): void {
  const counterRotate = (-spinDegrees).toFixed(3);
  const labelScale = Math.min(2.4, Math.max(0.45, 1 / zoom)).toFixed(3);

  for (const marker of spinGroup.querySelectorAll("[data-skyfield-upright]")) {
    if (!(marker instanceof SVGElement)) {
      continue;
    }

    const x = marker.dataset["x"];
    const y = marker.dataset["y"];

    if (x !== undefined && y !== undefined) {
      marker.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${counterRotate}) scale(${labelScale})`,
      );
    }
  }
}
