import {
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
} from "../use-skyfield/hooks/use-skyfield-playback/skyfield-playback.utilities";

import { RADIANS_PER_DEGREE } from "./use-skyfield-camera.constants";

import type {
  SkyfieldBodyPoint,
  SkyfieldCameraGroups,
  SkyfieldCameraMetrics,
  SkyfieldMotionState,
} from "./use-skyfield-camera.types";

// 🌎 Public Functions

/** Finds the mounted SVG, camera group, and spin group elements. */
export function findSkyfieldGroups(
  container: HTMLDivElement | null,
): SkyfieldCameraGroups | undefined {
  const svg = container?.querySelector("svg");
  const cameraGroup = svg?.querySelector("[data-skyfield-camera]");
  const spinGroup = svg?.querySelector("[data-skyfield-spin]");

  return svg instanceof SVGSVGElement &&
    cameraGroup instanceof SVGElement &&
    spinGroup instanceof SVGElement
    ? { cameraGroup, spinGroup, svg }
    : undefined;
}

/** Parses numeric scale, sidereal angle, and viewBox dimensions from SVG elements. */
export function parseCameraMetrics(
  svg: SVGSVGElement,
  cameraGroup: SVGElement,
  spinGroup: SVGElement,
): SkyfieldCameraMetrics | undefined {
  const referenceScale = Number(cameraGroup.dataset["skyfieldScale"]);
  const baseSidereal = Number(spinGroup.dataset["skyfieldLst"]);
  const viewBox = (svg.getAttribute("viewBox") ?? "").split(/\s+/u).map(Number);
  const width = viewBox[2] ?? 0;
  const height = viewBox[3] ?? 0;

  return Number.isFinite(referenceScale) &&
    Number.isFinite(baseSidereal) &&
    width > 0 &&
    height > 0
    ? { baseSidereal, height, referenceScale, width }
    : undefined;
}

/** Samples linearly interpolated body coordinates and swaps aspect layers at bracket boundaries. */
export function sampleAndApplyPlaybackFrame(
  container: HTMLDivElement | null,
  motion: SkyfieldMotionState,
): boolean {
  const groups = findSkyfieldGroups(container);
  const metrics =
    groups === undefined
      ? undefined
      : parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup);

  if (groups === undefined || metrics === undefined) {
    return false;
  }

  const clockMs = getSkyfieldPlaybackClockMs();
  const bracket = getSkyfieldPlaybackBracket(clockMs);

  if (bracket === undefined) {
    return false;
  }

  const interpolated = interpolateBracketBodies(
    bracket,
    clockMs,
    metrics.referenceScale,
  );

  motion.currentBodies = interpolated;
  motion.targetBodies = interpolated;

  if (motion.appliedAspectTimeMs !== bracket.before.timeMs) {
    replaceAspectsLayer(groups.spinGroup, bracket.before.aspectsMarkup);
    motion.appliedAspectTimeMs = bracket.before.timeMs;
  }

  return true;
}

/** Whether the sky dome's sidereal orientation should stay locked across incoming SVG frames. */
export function shouldLockSidereal(
  motion: Readonly<SkyfieldMotionState>,
  playback: Readonly<{
    currentTimeMs: number;
    playing: boolean;
    rangeStartMs: number;
  }>,
): boolean {
  return (
    motion.initialized &&
    playback.rangeStartMs > 0 &&
    (playback.playing ||
      playback.currentTimeMs > playback.rangeStartMs ||
      motion.lockedRangeStartMs === playback.rangeStartMs)
  );
}

// 🔏 Private Functions

/** Projects linearly interpolated `(RA, Dec)` positions between two playback keyframes. */
function interpolateBracketBodies(
  bracket: Readonly<{
    after: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
    before: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
  }>,
  clockMs: number,
  referenceScale: number,
): Map<string, SkyfieldBodyPoint> {
  const span = bracket.after.timeMs - bracket.before.timeMs;
  const fraction =
    span <= 0
      ? 0
      : Math.min(1, Math.max(0, (clockMs - bracket.before.timeMs) / span));
  const afterBySlug = new Map<
    string,
    { declinationDegrees: number; rightAscensionHours: number; slug: string }
  >();

  for (const body of bracket.after.bodies) {
    afterBySlug.set(body.slug, body);
  }
  const result = new Map<string, SkyfieldBodyPoint>();

  for (const start of bracket.before.bodies) {
    const end = afterBySlug.get(start.slug) ?? start;
    const deltaRa =
      ((((end.rightAscensionHours - start.rightAscensionHours + 36) % 24) +
        24) %
        24) -
      12;
    const rightAscension = start.rightAscensionHours + deltaRa * fraction;
    const declination =
      start.declinationDegrees +
      (end.declinationDegrees - start.declinationDegrees) * fraction;
    const radius =
      referenceScale * Math.tan(((90 - declination) * RADIANS_PER_DEGREE) / 2);
    const angle = rightAscension * 15 * RADIANS_PER_DEGREE;

    result.set(start.slug, {
      x: radius * Math.sin(angle),
      y: -radius * Math.cos(angle),
    });
  }

  return result;
}

/** Swaps `<g data-layer="aspects">` in-place inside `spinGroup` without rebuilding stars or constellations. */
function replaceAspectsLayer(
  spinGroup: SVGElement,
  aspectsMarkup: string,
): void {
  spinGroup.querySelector('[data-layer="aspects"]')?.remove();

  if (aspectsMarkup === "") {
    return;
  }

  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg">${aspectsMarkup}</svg>`,
    "image/svg+xml",
  );
  const nextLayer = parsed.querySelector('[data-layer="aspects"]');

  if (nextLayer === null) {
    return;
  }

  const imported = document.importNode(nextLayer, true);
  const bodiesLayer = spinGroup.querySelector('[data-layer="bodies"]');

  if (bodiesLayer === null) {
    spinGroup.append(imported);
  } else {
    bodiesLayer.before(imported);
  }
}
