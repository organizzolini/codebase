import type {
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

/** Parses aspect or eclipse metadata attributes from a hovered polyline element. */
export function readAspectDataset(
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

/** Parses a hovered catalog star and places it on screen. */
export function readStarDataset(
  node: Readonly<SVGElement>,
  { matrix }: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
): SkyfieldHoveredStar | undefined {
  const parts = (node.dataset["star"] ?? "").split("|");
  const hipparcosNumber = Number(parts[0]);
  const magnitude = Number(parts[1]);

  if (!Number.isFinite(magnitude)) {
    return undefined;
  }

  const cx = Number(node.getAttribute("cx"));
  const cy = Number(node.getAttribute("cy"));

  let constellationName: string | undefined;

  for (const constellation of details.constellations) {
    for (const star of constellation.stars) {
      if (star.hipparcosNumber === hipparcosNumber) {
        constellationName = constellation.name;
        break;
      }
    }

    if (constellationName !== undefined) {
      break;
    }
  }

  return {
    colorIndex: Number(parts[4]),
    constellationName,
    declinationDegrees: Number(parts[3]),
    hipparcosNumber,
    magnitude,
    name: parts[5],
    rightAscensionHours: Number(parts[2]),
    screenX: matrix.a * cx + matrix.c * cy + matrix.e,
    screenY: matrix.b * cx + matrix.d * cy + matrix.f,
  };
}

// 🔏 Private Functions
