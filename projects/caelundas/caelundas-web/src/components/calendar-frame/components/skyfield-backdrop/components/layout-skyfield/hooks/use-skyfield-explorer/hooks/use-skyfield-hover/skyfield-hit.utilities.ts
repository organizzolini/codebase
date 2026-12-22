import { normalizeSlug } from "../../../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getSkyfieldAlmanac,
  getSkyfieldDetails,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { parseSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/skyfield-target.utilities";
import { SKYFIELD_STAR_NAMES } from "../../../../components/skyfield-hover-card/skyfield-star-names.constants";

import {
  ASPECT_PIXELS,
  ASPECT_SELECTOR,
  BODY_PIXELS,
  BRIGHT_MAGNITUDE,
  CONSTELLATION_PIXELS,
  CONSTELLATION_SELECTOR,
  DRAWN_OVER_PIXELS,
  FAINT_STAR_PIXELS,
  LABEL_PIXELS,
  STAR_PIXELS,
} from "./use-skyfield-hover.constants";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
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
  SkyfieldClickRule,
  SkyfieldSpinHit,
} from "./use-skyfield-hover.types";

// 🌎 Public Functions

/** What a click at a screen point lands on: bodies, then labels, stars, aspects and figures. */
export function findClickedTarget(
  x: number,
  y: number,
): SkyfieldTarget | undefined {
  const hit = readSpinHitContext(x, y);

  if (hit === undefined) {
    return undefined;
  }

  for (const rule of listClickRules()) {
    let best: SkyfieldTarget | undefined;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const node of hit.spinGroup.querySelectorAll<SVGElement>(
      rule.selector,
    )) {
      const distance = rule.measure(node, hit);

      // A later node is drawn on top, so it takes a tie.
      if (
        distance <= rule.reach(node) &&
        distance < bestDistance + DRAWN_OVER_PIXELS
      ) {
        // An unreadable target is passed over for the next one.
        const target = parseSkyfieldTarget(rule.focus(node));

        if (target !== undefined) {
          best = target;
          bestDistance = Math.min(distance, bestDistance);
        }
      }
    }

    if (best !== undefined) {
      return best;
    }
  }

  return undefined;
}

/** Finds the closest aspect polyline within 12 screen pixels of the cursor. */
export function findNearestAspect(
  hit: Readonly<SkyfieldSpinHit>,
): SkyfieldHoveredAspect | undefined {
  const reach = ASPECT_PIXELS / hit.screenScale;
  const tie = DRAWN_OVER_PIXELS / hit.screenScale;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestNode: SVGElement | undefined;

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    ASPECT_SELECTOR,
  )) {
    const distance = distanceToPolyline(
      hit.localX,
      hit.localY,
      polyline.getAttribute("points") ?? "",
    );

    if (distance < reach && distance < bestDistance + tie) {
      bestDistance = Math.min(distance, bestDistance);
      bestNode = polyline;
    }
  }

  return bestNode === undefined ? undefined : readAspectDataset(bestNode);
}

/** Finds the closest plotted body within 18 screen pixels of the cursor. */
export function findNearestBody(
  hit: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
): SkyfieldBodyDetail | undefined {
  let bestDistance = BODY_PIXELS;
  let bestSlug: string | undefined;

  for (const marker of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-body]",
  )) {
    const distance = measureMarker(marker, hit);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestSlug = marker.dataset["body"];
    }
  }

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

  let bestDistance = CONSTELLATION_PIXELS / hit.screenScale;
  let bestKey: string | undefined;

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    CONSTELLATION_SELECTOR,
  )) {
    const distance = distanceToPolyline(
      hit.localX,
      hit.localY,
      polyline.getAttribute("points") ?? "",
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      bestKey = polyline.parentElement?.dataset["constellation"];
    }
  }

  return bestKey === undefined
    ? undefined
    : details.constellations.find(
        (entry) => entry.designation === bestKey || entry.name === bestKey,
      );
}

/** Finds and parses the closest catalog star within 10 screen pixels of the cursor. */
export function findNearestStar(
  hit: Readonly<SkyfieldSpinHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  enabled: boolean,
): SkyfieldHoveredStar | undefined {
  const bestNode = enabled ? findClosestStarNode(hit) : undefined;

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
    rightAscensionHours: Number(parts[2]),
    screenX: hit.matrix.a * cx + hit.matrix.c * cy + hit.matrix.e,
    screenY: hit.matrix.b * cx + hit.matrix.d * cy + hit.matrix.f,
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

// 🔏 Private Functions

/** `aspect:…` or `eclipse:…` for a line; a pattern takes every body of its event. */
function aspectFocus(node: SVGElement): string {
  const { aspect, bodyA, bodyB, compound, eclipse, eventId } = node.dataset;

  if (eclipse !== undefined) {
    return `eclipse:${eclipse}`;
  }

  const entry =
    compound === undefined
      ? undefined
      : getSkyfieldAlmanac().aspects.find((item) => item.eventId === eventId);

  return ["aspect", aspect, ...(entry?.bodySlugs ?? [bodyA, bodyB])].join(":");
}

/** `constellation:…` for a figure line, named by its details when loaded. */
function constellationFocus(node: SVGElement): string {
  const key = node.parentElement?.dataset["constellation"] ?? "";
  const found = getSkyfieldDetails().constellations.find(
    (entry) => entry.designation === key || entry.name === key,
  );

  return `constellation:${normalizeSlug(found?.name ?? key)}`;
}

/** Minimum Euclidean distance from `(pointX, pointY)` to any segment of an SVG polyline points string. */
function distanceToPolyline(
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

/** Finds the closest catalog star SVG node within 10 screen pixels of the cursor. */
function findClosestStarNode(
  hit: Readonly<SkyfieldSpinHit>,
): SVGElement | undefined {
  let bestDistance = STAR_PIXELS / hit.screenScale;
  let bestNode: SVGElement | undefined;

  for (const circle of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-star]",
  )) {
    const distance = Math.hypot(
      hit.localX - Number(circle.getAttribute("cx")),
      hit.localY - Number(circle.getAttribute("cy")),
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      bestNode = circle;
    }
  }

  return bestNode;
}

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

/** `sign:…`, `division:…`, `season:…` or `apsis:…` for a label. */
function labelFocus(node: SVGElement): string {
  const { sign, solarApsis, wheel, wheelSeason } = node.dataset;

  if (sign !== undefined) {
    return `sign:${sign}`;
  }

  if (wheel !== undefined) {
    return `division:${wheel}`;
  }

  return wheelSeason === undefined
    ? `apsis:${solarApsis ?? ""}`
    : `season:${wheelSeason}`;
}

/** A click's targets in the order they win, with each one's reach in screen pixels. */
function listClickRules(): readonly SkyfieldClickRule[] {
  return [
    {
      focus: (node) => `body:${node.dataset["body"] ?? ""}`,
      measure: measureMarker,
      reach: () => BODY_PIXELS,
      selector: "[data-body]",
    },
    {
      focus: labelFocus,
      measure: measureLabel,
      reach: () => LABEL_PIXELS,
      selector:
        "[data-sign], [data-wheel], [data-wheel-season], [data-solar-apsis]",
    },
    {
      focus: starFocus,
      measure: measureStar,
      reach: starReach,
      selector: "[data-star]",
    },
    {
      focus: aspectFocus,
      measure: measureLine,
      reach: () => ASPECT_PIXELS,
      selector: ASPECT_SELECTOR,
    },
    {
      focus: constellationFocus,
      measure: measureLine,
      reach: () => CONSTELLATION_PIXELS,
      selector: CONSTELLATION_SELECTOR,
    },
  ];
}

/** Screen pixels from the pointer to a label's box; a label not laid out is nowhere. */
function measureLabel(
  node: SVGElement,
  { x, y }: Readonly<SkyfieldSpinHit>,
): number {
  const box = node.getBoundingClientRect();

  return box.width === 0 && box.height === 0
    ? Number.POSITIVE_INFINITY
    : Math.hypot(
        Math.max(box.left - x, 0, x - box.right),
        Math.max(box.top - y, 0, y - box.bottom),
      );
}

/** Screen pixels from the pointer to a polyline. */
function measureLine(
  node: SVGElement,
  { localX, localY, screenScale }: Readonly<SkyfieldSpinHit>,
): number {
  return (
    screenScale *
    distanceToPolyline(localX, localY, node.getAttribute("points") ?? "")
  );
}

/** Screen pixels from the pointer to a body, where it is animated to. */
function measureMarker(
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

/** Screen pixels from the pointer to a star. */
function measureStar(
  node: SVGElement,
  { localX, localY, screenScale }: Readonly<SkyfieldSpinHit>,
): number {
  return (
    screenScale *
    Math.hypot(
      localX - Number(node.getAttribute("cx")),
      localY - Number(node.getAttribute("cy")),
    )
  );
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

/** `star:…` by Hipparcos number; a star without one is numbered 0, which names nothing. */
function starFocus(node: SVGElement): string {
  return `star:${node.dataset["star"]?.split("|")[0] ?? ""}`;
}

/** A named or bright star is easier to click than the faint ones crowding it. */
function starReach(node: SVGElement): number {
  const [hipparcosNumber, magnitude] = (node.dataset["star"] ?? "").split("|");

  return SKYFIELD_STAR_NAMES[Number(hipparcosNumber)] !== undefined ||
    Number(magnitude) < BRIGHT_MAGNITUDE
    ? STAR_PIXELS
    : FAINT_STAR_PIXELS;
}
