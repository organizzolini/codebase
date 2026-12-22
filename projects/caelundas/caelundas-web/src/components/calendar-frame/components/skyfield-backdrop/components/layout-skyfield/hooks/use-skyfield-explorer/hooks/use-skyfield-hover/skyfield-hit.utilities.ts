import {
  ASPECT_PIXELS,
  ASPECT_SELECTOR,
  BODY_PIXELS,
  CONSTELLATION_PIXELS,
  CONSTELLATION_SELECTOR,
  DRAWN_OVER_PIXELS,
  STAR_PIXELS,
} from "./use-skyfield-hover.constants";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldHoveredAspect,
  SkyfieldHoveredStar,
} from "../../use-skyfield-explorer.types";
import type {
  SkyfieldCandidate,
  SkyfieldSpinHit,
} from "./use-skyfield-hover.types";

// 🌎 Public Functions

/** Minimum Euclidean distance from `(pointX, pointY)` to any segment of an SVG polyline points string. */
export function distanceToPolyline(
  pointX: number,
  pointY: number,
  points: string,
): number {
  let best = Number.POSITIVE_INFINITY;
  let previousX = Number.NaN;
  let previousY = Number.NaN;

  for (const pair of points.trim().split(/\s+/u)) {
    const [rawX, rawY] = pair.split(",");
    const x = Number(rawX);
    const y = Number(rawY);

    if (Number.isFinite(previousX) && Number.isFinite(x)) {
      const dx = x - previousX;
      const dy = y - previousY;
      const lengthSquared = dx * dx + dy * dy;
      const ratio =
        lengthSquared === 0
          ? 0
          : Math.max(
              0,
              Math.min(
                1,
                ((pointX - previousX) * dx + (pointY - previousY) * dy) /
                  lengthSquared,
              ),
            );

      best = Math.min(
        best,
        Math.hypot(
          pointX - (previousX + ratio * dx),
          pointY - (previousY + ratio * dy),
        ),
      );
    }

    previousX = x;
    previousY = y;
  }

  return best;
}

/** The constellation a figure's key names, by designation or name. */
export function findConstellation(
  details: Readonly<SkyfieldDetailsSnapshot>,
  key: string,
): SkyfieldConstellationDetail | undefined {
  // A loop rather than a predicate keeps the call stacks shallow.
  for (const entry of details.constellations) {
    if (entry.designation === key || entry.name === key) {
      return entry;
    }
  }

  return undefined;
}

/** Finds the closest aspect polyline within 12 screen pixels of the cursor. */
export function findNearestAspect(
  hit: Readonly<SkyfieldSpinHit>,
): SkyfieldHoveredAspect | undefined {
  const reach = ASPECT_PIXELS / hit.screenScale;
  const candidates: SkyfieldCandidate<SVGElement>[] = [];

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    ASPECT_SELECTOR,
  )) {
    const distance = distanceToPolyline(
      hit.localX,
      hit.localY,
      polyline.getAttribute("points") ?? "",
    );

    if (distance < reach) {
      candidates.push({ distance, found: polyline });
    }
  }

  const bestNode = pickNearest(candidates, DRAWN_OVER_PIXELS / hit.screenScale);

  return bestNode === undefined ? undefined : readAspectDataset(bestNode);
}

/** Finds the closest plotted body within 18 screen pixels of the cursor. */
export function findNearestBody(
  hit: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
): SkyfieldBodyDetail | undefined {
  const candidates: SkyfieldCandidate<string | undefined>[] = [];

  for (const marker of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-body]",
  )) {
    const distance = measureMarker(marker, hit);

    if (distance < BODY_PIXELS) {
      candidates.push({ distance, found: marker.dataset["body"] });
    }
  }

  // Measured in screen pixels already.
  const bestSlug = pickNearest(candidates, DRAWN_OVER_PIXELS);

  if (bestSlug === undefined) {
    return undefined;
  }

  for (const entry of details.bodies) {
    if (entry.slug === bestSlug) {
      return entry;
    }
  }

  return undefined;
}

/** Finds the closest constellation polyline within 16 screen pixels of the cursor. */
export function findNearestConstellation(
  hit: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  enabled: boolean,
): SkyfieldConstellationDetail | undefined {
  if (!enabled) {
    return undefined;
  }

  const reach = CONSTELLATION_PIXELS / hit.screenScale;
  const candidates: SkyfieldCandidate<string | undefined>[] = [];

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    CONSTELLATION_SELECTOR,
  )) {
    const distance = distanceToPolyline(
      hit.localX,
      hit.localY,
      polyline.getAttribute("points") ?? "",
    );

    if (distance < reach) {
      const found = polyline.parentElement?.dataset["constellation"];

      candidates.push({ distance, found });
    }
  }

  const bestKey = pickNearest(candidates, DRAWN_OVER_PIXELS / hit.screenScale);

  return bestKey === undefined
    ? undefined
    : findConstellation(details, bestKey);
}

/** Finds and parses the closest catalog star within 10 screen pixels of the cursor. */
export function findNearestStar(
  hit: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  enabled: boolean,
): SkyfieldHoveredStar | undefined {
  const bestNode = enabled
    ? pickNearest(listStarsInReach(hit), DRAWN_OVER_PIXELS / hit.screenScale)
    : undefined;

  if (bestNode === undefined) {
    return undefined;
  }

  const parts = (bestNode.dataset["star"] ?? "").split("|");
  const hipparcosNumber = Number(parts[0]);
  const magnitude = Number(parts[1]);

  if (!Number.isFinite(magnitude)) {
    return undefined;
  }

  const cx = Number(bestNode.getAttribute("cx"));
  const cy = Number(bestNode.getAttribute("cy"));

  return {
    colorIndex: Number(parts[4]),
    constellationName: findStarOwnerName(
      details.constellations,
      hipparcosNumber,
    ),
    declinationDegrees: Number(parts[3]),
    hipparcosNumber,
    magnitude,
    name: parts[5],
    rightAscensionHours: Number(parts[2]),
    screenX: hit.matrix.a * cx + hit.matrix.c * cy + hit.matrix.e,
    screenY: hit.matrix.b * cx + hit.matrix.d * cy + hit.matrix.f,
  };
}

/** Screen pixels from the pointer to a body, where it is animated to. */
export function measureMarker(
  node: SVGElement,
  { localX, localY, screenScale }: Readonly<SkyfieldSpinHit>,
): number {
  return (
    screenScale *
    Math.hypot(
      localX - Number(node.dataset["liveX"] ?? node.dataset["x"]),
      localY - Number(node.dataset["liveY"] ?? node.dataset["y"]),
    )
  );
}

/**
 * The nearest candidate; a later one, drawn on top, wins within a tie.
 */
export function pickNearest<Found>(
  candidates: readonly Readonly<SkyfieldCandidate<Found>>[],
  tie: number,
): Found | undefined {
  let bestDistance = Number.POSITIVE_INFINITY;
  let best: Found | undefined;

  for (const { distance, found } of candidates) {
    if (distance < bestDistance + tie) {
      bestDistance = Math.min(distance, bestDistance);
      best = found;
    }
  }

  return best;
}

/** Computes inverse screen-matrix coordinates and scale for `[data-skyfield-spin]`. */
export function readSpinHitContext(
  x: number,
  y: number,
): SkyfieldSpinHit | undefined {
  const spinGroup = document.querySelector("[data-skyfield-spin]");

  if (!(spinGroup instanceof SVGGraphicsElement)) {
    return undefined;
  }

  const matrix = spinGroup.getScreenCTM();

  if (matrix === null) {
    return undefined;
  }

  const inverse = matrix.inverse();

  return {
    localX: inverse.a * x + inverse.c * y + inverse.e,
    localY: inverse.b * x + inverse.d * y + inverse.f,
    matrix,
    screenScale: Math.max(0.0001, Math.hypot(matrix.a, matrix.b)),
    spinGroup,
    x,
    y,
  };
}

// 🔏 Private Functions

/** Finds the constellation name that owns a Hipparcos star number, if any. */
function findStarOwnerName(
  constellations: readonly SkyfieldConstellationDetail[],
  hipparcosNumber: number,
): string | undefined {
  for (const constellation of constellations) {
    for (const star of constellation.stars) {
      if (star.hipparcosNumber === hipparcosNumber) {
        return constellation.name;
      }
    }
  }

  return undefined;
}

/** Lists the catalog star nodes within 10 screen pixels of the cursor. */
function listStarsInReach(
  hit: Readonly<SkyfieldSpinHit>,
): SkyfieldCandidate<SVGElement>[] {
  const reach = STAR_PIXELS / hit.screenScale;
  const candidates: SkyfieldCandidate<SVGElement>[] = [];

  for (const circle of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-star]",
  )) {
    const distance = Math.hypot(
      hit.localX - Number(circle.getAttribute("cx")),
      hit.localY - Number(circle.getAttribute("cy")),
    );

    if (distance < reach) {
      candidates.push({ distance, found: circle });
    }
  }

  return candidates;
}

/** Parses aspect or eclipse metadata attributes from a hovered polyline element. */
function readAspectDataset(
  node: Readonly<SVGElement>,
): SkyfieldHoveredAspect | undefined {
  const { dataset } = node;
  const prefix = dataset["aspect"] === undefined ? "eclipse" : "aspect";
  const aspectSlug = dataset[prefix];
  const { bodyA: bodyASlug, bodyB: bodyBSlug } = dataset;

  if (
    aspectSlug === undefined ||
    bodyASlug === undefined ||
    bodyBSlug === undefined
  ) {
    return undefined;
  }

  return {
    actualAngleDegrees: Number(dataset["angle"] ?? 0),
    aspectGlyph: dataset[`${prefix}Glyph`] ?? "",
    aspectName: dataset[`${prefix}Name`] ?? aspectSlug,
    aspectSlug,
    bodyASlug,
    bodyBSlug,
    compoundSlug: dataset["compound"],
    eventId: dataset["eventId"],
  };
}
