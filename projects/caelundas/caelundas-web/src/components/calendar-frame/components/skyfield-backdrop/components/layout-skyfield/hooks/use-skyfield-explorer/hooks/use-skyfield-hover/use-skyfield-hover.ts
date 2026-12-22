import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import {
  getEmptySkyfieldDetails,
  getSkyfieldDetails,
  subscribeSkyfieldDetails,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldHoveredAspect,
  SkyfieldHoveredStar,
  SkyfieldHoverTarget,
} from "../../use-skyfield-explorer.types";
import type {
  UseSkyfieldHoverParameters,
  UseSkyfieldHoverResult,
} from "./use-skyfield-hover.types";

// 🧩 Hook

/**
 * Tracks hovered skyfield bodies, stars, and constellations using inverse screen-matrix hit-testing.
 */
export function useSkyfieldHover(
  parameters: Readonly<UseSkyfieldHoverParameters>,
): UseSkyfieldHoverResult {
  const { constellationCards, starCards } = parameters;

  // 🪝 Hooks
  const details = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const [hovered, setHovered] = useState<SkyfieldHoverTarget>();
  const highlightedKey = useReference<null | string>(null);
  const highlightedAspect = useReference<null | string>(null);

  // 🏗 Setup

  // 💪 Handlers
  const commitHover = useCallback((found?: SkyfieldHoverTarget): void => {
    const nextConstellation =
      found?.constellation === undefined
        ? null
        : `[data-constellation="${found.constellation.designation}"]`;
    const nextAspect =
      found?.aspect === undefined ? null : aspectLineSelector(found.aspect);

    highlightSvgElement(highlightedKey.current, nextConstellation, false);
    highlightSvgElement(highlightedAspect.current, nextAspect, true);
    highlightedKey.current = nextConstellation;
    highlightedAspect.current = nextAspect;
    setHovered(found);
  }, []);

  const clearHover = useCallback((): void => {
    commitHover();
  }, [commitHover]);

  const updateHover = useCallback(
    (x: number, y: number): void => {
      const hit = readSpinHitContext(x, y);

      if (hit === undefined) {
        commitHover();

        return;
      }

      const body = findNearestBody(hit, details);
      const aspect = body === undefined ? findNearestAspect(hit) : undefined;

      if (body !== undefined || aspect !== undefined) {
        commitHover(body === undefined ? { aspect, x, y } : { body, x, y });

        return;
      }

      const star = findNearestStar(hit, details, starCards);

      if (star !== undefined) {
        commitHover({ star, x, y });

        return;
      }

      const constellation = findNearestConstellation(
        hit,
        details,
        constellationCards,
      );

      commitHover(
        constellation === undefined ? undefined : { constellation, x, y },
      );
    },
    [commitHover, constellationCards, details, starCards],
  );

  const findClickedBody = useCallback(
    (x: number, y: number): SkyfieldBodyDetail | undefined => {
      const hit = readSpinHitContext(x, y);

      return hit === undefined ? undefined : findNearestBody(hit, details);
    },
    [details],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    return () => {
      highlightSvgElement(highlightedKey.current, null, false);
      highlightSvgElement(highlightedAspect.current, null, true);
    };
  }, []);

  // 🎁 Result
  return { clearHover, findClickedBody, hovered, updateHover };
}

// 🔏 Private Functions

/** Formats the CSS attribute selector for a hovered aspect polyline. */
function aspectLineSelector(aspect: Readonly<SkyfieldHoveredAspect>): string {
  return `[data-layer="aspects"] polyline[data-aspect="${aspect.aspectSlug}"][data-body-a="${aspect.bodyASlug}"][data-body-b="${aspect.bodyBSlug}"]`;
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
  hit: Readonly<{
    localX: number;
    localY: number;
    screenScale: number;
    spinGroup: SVGGraphicsElement;
  }>,
): SVGElement | undefined {
  let bestDistance = 10 / hit.screenScale;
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

/** Finds the closest aspect polyline within 12 screen pixels of the cursor. */
function findNearestAspect(
  hit: Readonly<{
    localX: number;
    localY: number;
    screenScale: number;
    spinGroup: SVGGraphicsElement;
  }>,
): SkyfieldHoveredAspect | undefined {
  let bestDistance = 12 / hit.screenScale;
  let bestNode: SVGElement | undefined;

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    '[data-layer="aspects"] polyline[data-aspect], [data-layer="eclipses"] polyline[data-eclipse]',
  )) {
    const distance = distanceToPolyline(
      hit.localX,
      hit.localY,
      polyline.getAttribute("points") ?? "",
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      bestNode = polyline;
    }
  }

  return bestNode === undefined ? undefined : readAspectDataset(bestNode);
}

/** Finds the closest plotted body within 18 screen pixels of the cursor. */
function findNearestBody(
  hit: Readonly<{
    localX: number;
    localY: number;
    screenScale: number;
    spinGroup: SVGGraphicsElement;
  }>,
  details: Readonly<SkyfieldDetailsSnapshot>,
): SkyfieldBodyDetail | undefined {
  let bestDistance = 18 / hit.screenScale;
  let bestSlug: string | undefined;

  for (const marker of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-body]",
  )) {
    const distance = Math.hypot(
      hit.localX - Number(marker.dataset["liveX"] ?? marker.dataset["x"]),
      hit.localY - Number(marker.dataset["liveY"] ?? marker.dataset["y"]),
    );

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
function findNearestConstellation(
  hit: Readonly<{
    localX: number;
    localY: number;
    screenScale: number;
    spinGroup: SVGGraphicsElement;
  }>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  enabled: boolean,
): SkyfieldConstellationDetail | undefined {
  if (!enabled) {
    return undefined;
  }

  let bestDistance = 16 / hit.screenScale;
  let bestKey: string | undefined;

  for (const polyline of hit.spinGroup.querySelectorAll<SVGElement>(
    "[data-constellation] polyline",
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
function findNearestStar(
  hit: Readonly<{
    localX: number;
    localY: number;
    matrix: DOMMatrix;
    screenScale: number;
    spinGroup: SVGGraphicsElement;
  }>,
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
    name: parts[5],
    rightAscensionHours: Number(parts[2]),
    screenX: hit.matrix.a * cx + hit.matrix.c * cy + hit.matrix.e,
    screenY: hit.matrix.b * cx + hit.matrix.d * cy + hit.matrix.f,
  };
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

/** Highlights a hovered SVG element by selector and clears any previous highlight. */
function highlightSvgElement(
  previous: null | string,
  next: null | string,
  isAspect: boolean,
): void {
  if (previous === next) {
    return;
  }

  if (previous !== null) {
    const oldNode = document.querySelector(previous);

    if (oldNode instanceof SVGElement) {
      oldNode.style.strokeOpacity = "";
      oldNode.style.strokeWidth = "";
    }
  }

  if (next !== null) {
    const nextNode = document.querySelector(next);

    if (nextNode instanceof SVGElement) {
      nextNode.style.strokeOpacity = isAspect ? "1" : "0.95";
      nextNode.style.strokeWidth = isAspect ? "2.8" : "2.2";
    }
  }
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

/** Computes inverse screen-matrix coordinates and scale for `[data-skyfield-spin]`. */
function readSpinHitContext(
  x: number,
  y: number,
):
  | undefined
  | {
      localX: number;
      localY: number;
      matrix: DOMMatrix;
      screenScale: number;
      spinGroup: SVGGraphicsElement;
    } {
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
  };
}
