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
} from "../../../../../../hooks/use-skyfield/skyfield-details.utilities";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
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

  // 🏗 Setup

  // 💪 Handlers
  const clearHover = useCallback((): void => {
    highlightConstellation(highlightedKey.current, null);
    highlightedKey.current = null;
    setHovered(undefined);
  }, []);

  const updateHover = useCallback(
    (x: number, y: number): void => {
      const hit = readSpinHitContext(x, y);
      let found: SkyfieldHoverTarget | undefined;

      if (hit !== undefined) {
        const body = findNearestBody(hit, details);

        if (body === undefined) {
          const star = starCards ? findNearestStar(hit, details) : undefined;
          const constellation =
            star === undefined && constellationCards
              ? findNearestConstellation(hit, details)
              : undefined;

          found = buildHoverTarget({ constellation, star, x, y });
        } else {
          found = { body, x, y };
        }
      }

      highlightedKey.current = syncConstellationHighlight(
        highlightedKey.current,
        found,
      );
      setHovered(found);
    },
    [constellationCards, details, starCards],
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
      highlightConstellation(highlightedKey.current, null);
    };
  }, []);

  // 🎁 Result
  return { clearHover, findClickedBody, hovered, updateHover };
}

// 🔏 Private Functions

/** Wraps the winning star or constellation hit into a hover target. */
function buildHoverTarget(
  input: Readonly<{
    constellation: SkyfieldConstellationDetail | undefined;
    star: SkyfieldHoveredStar | undefined;
    x: number;
    y: number;
  }>,
): SkyfieldHoverTarget | undefined {
  if (input.star !== undefined) {
    return { star: input.star, x: input.x, y: input.y };
  }

  if (input.constellation !== undefined) {
    return { constellation: input.constellation, x: input.x, y: input.y };
  }

  return undefined;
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

  for (const circle of hit.spinGroup.querySelectorAll("[data-star]")) {
    if (!(circle instanceof SVGElement)) {
      continue;
    }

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

  for (const marker of hit.spinGroup.querySelectorAll("[data-body]")) {
    if (!(marker instanceof SVGElement)) {
      continue;
    }

    const distance = Math.hypot(
      hit.localX - Number(marker.dataset["x"]),
      hit.localY - Number(marker.dataset["y"]),
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      bestSlug = marker.dataset["body"];
    }
  }

  return bestSlug === undefined
    ? undefined
    : details.bodies.find((entry) => entry.slug === bestSlug);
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
): SkyfieldConstellationDetail | undefined {
  let bestDistance = 16 / hit.screenScale;
  let bestKey: string | undefined;

  for (const group of hit.spinGroup.querySelectorAll("[data-constellation]")) {
    const key =
      group instanceof SVGElement ? group.dataset["constellation"] : undefined;

    if (key === undefined) {
      continue;
    }

    for (const polyline of group.querySelectorAll("polyline")) {
      const distance = distanceToPolyline(
        hit.localX,
        hit.localY,
        polyline.getAttribute("points") ?? "",
      );

      if (distance < bestDistance) {
        bestDistance = distance;
        bestKey = key;
      }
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
): SkyfieldHoveredStar | undefined {
  const bestNode = findClosestStarNode(hit);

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

/** Highlights the hovered constellation SVG group and clears any previous highlight. */
function highlightConstellation(
  previous: null | string,
  next: null | string,
): void {
  if (previous === next || typeof document === "undefined") {
    return;
  }

  if (previous !== null) {
    const oldGroup = document.querySelector(
      `[data-constellation="${previous}"]`,
    );

    if (oldGroup instanceof SVGElement) {
      oldGroup.style.strokeOpacity = "";
      oldGroup.style.strokeWidth = "";
    }
  }

  if (next !== null) {
    const nextGroup = document.querySelector(`[data-constellation="${next}"]`);

    if (nextGroup instanceof SVGElement) {
      nextGroup.style.strokeOpacity = "0.95";
      nextGroup.style.strokeWidth = "2.2";
    }
  }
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
  if (typeof document === "undefined") {
    return undefined;
  }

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

/** Syncs the SVG highlight to the hovered constellation designation and returns the active key. */
function syncConstellationHighlight(
  previous: null | string,
  found: Readonly<SkyfieldHoverTarget> | undefined,
): null | string {
  const next = found?.constellation?.designation ?? null;

  highlightConstellation(previous, next);

  return next;
}
