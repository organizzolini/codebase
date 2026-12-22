import { PLEIADES_STAR_NAMES } from "../../components/layout-skyfield/components/skyfield-hover-card/skyfield-star-names.constants";
import {
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { getSkyfieldAlmanac } from "../use-skyfield-overrides/skyfield-store.utilities";
import {
  DEFAULT_OBSERVER,
  EMPTY_SKYFIELD_ALMANAC,
} from "../use-skyfield/skyfield.constants";

import {
  PLEIADES_HIGHLIGHT_ATTRIBUTES,
  RADIANS_PER_DEGREE,
} from "./use-skyfield-camera.constants";

import type {
  SkyfieldBodyPoint,
  SkyfieldCameraGroups,
  SkyfieldCameraMetrics,
  SkyfieldMotionState,
} from "./use-skyfield-camera.types";

// 🌎 Public Functions

/** Computes the upright counter-rotation and inverse zoom transform for overlaid SVG markers. */
export function computeUprightSuffix(
  spinGroup: SVGElement,
  motion: Readonly<SkyfieldMotionState>,
): string {
  const baseSidereal = Number(spinGroup.dataset["skyfieldLst"] ?? "0");
  const displayedSidereal =
    motion.currentSidereal ??
    (Number.isFinite(baseSidereal) ? baseSidereal : 0);
  const spinDegrees = -(
    displayedSidereal +
    (motion.camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
  );

  return `rotate(${(-spinDegrees).toFixed(3)}) scale(${Math.min(2.4, Math.max(0.45, 1 / motion.camera.zoom)).toFixed(3)})`;
}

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

/** Tints and outlines each named Pleiades star the sky draws; one below the faintest magnitude is absent and skipped. */
export function highlightPleiadesStars(spinGroup: SVGElement): void {
  for (const hipparcosNumber of Object.keys(PLEIADES_STAR_NAMES)) {
    const star = spinGroup.querySelector(`[data-star^="${hipparcosNumber}|"]`);

    for (const [name, value] of Object.entries(PLEIADES_HIGHLIGHT_ATTRIBUTES)) {
      star?.setAttribute(name, value);
    }
  }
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

/** Reads the plotted `(x, y)` coordinates of each celestial body marker in a mounted SVG. */
export function readBodyTargets(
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

/** Clears active animation state when leaving the Skyfield layout. */
export function resetMotionState(motion: SkyfieldMotionState): void {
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

  // Only swap server-rendered aspect markup when client-side almanac overlays are not active.
  if (
    getSkyfieldAlmanac() === EMPTY_SKYFIELD_ALMANAC &&
    motion.appliedAspectTimeMs !== bracket.before.timeMs
  ) {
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

/** Updates aspect polylines and midpoint labels to follow animated celestial bodies. */
export function updateAspectElements(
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

/** Turns the sky toward a newly arrived SVG's sidereal angle, unless playback holds the dome's orientation. */
export function updateTargetSidereal(
  spinGroup: SVGElement,
  motion: SkyfieldMotionState,
  playback: Parameters<typeof shouldLockSidereal>[1],
): void {
  if (shouldLockSidereal(motion, playback)) {
    return;
  }

  const nextSidereal = Number(spinGroup.dataset["skyfieldLst"]);

  motion.lockedRangeStartMs = playback.rangeStartMs;
  motion.targetSidereal = Number.isFinite(nextSidereal)
    ? nextSidereal
    : undefined;
}

/** Keeps body markers and zodiac glyphs upright and records `data-live-x`/`data-live-y` for hit-testing. */
export function updateUprightMarkers(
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
      if (point !== undefined) {
        marker.dataset["liveX"] = x;
        marker.dataset["liveY"] = y;
      }

      marker.setAttribute(
        "transform",
        `translate(${x} ${y}) ${transformSuffix}`,
      );
    }
  }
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
    const deltaRightAscension =
      ((((end.rightAscensionHours - start.rightAscensionHours + 36) % 24) +
        24) %
        24) -
      12;
    const rightAscension =
      start.rightAscensionHours + deltaRightAscension * fraction;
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
