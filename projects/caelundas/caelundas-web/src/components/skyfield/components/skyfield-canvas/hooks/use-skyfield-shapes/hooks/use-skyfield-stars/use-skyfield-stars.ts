import { useMemo } from "react";

import { useSkyfieldProjection } from "../../../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import {
  GLOW_MAGNITUDE_LIMIT,
  GLOW_RADIUS_FACTOR,
  PLEIADES,
  PLEIADES_HIGHLIGHT_ATTRIBUTES,
  STARS_BY_COLOR,
} from "../../skyfield-shapes.constants";

import type { SkyfieldOptions } from "../../../../../../hooks/use-skyfield/use-skyfield.types";
import type { UseSkyfieldProjectionResult } from "../../../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { SkyfieldView } from "../../../use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldGlows,
  SkyfieldPath,
  SkyfieldShape,
} from "../../use-skyfield-shapes.types";
import type {
  StarTools,
  UseSkyfieldStarsResult,
} from "./use-skyfield-stars.types";

// 🧩 Hook

/**
 * Builds the stars and the glows behind the bright ones.
 */
export function useSkyfieldStars(): UseSkyfieldStarsResult {
  // 🪝 Hooks
  const { isOnCanvas } = useSkyfieldProjection();

  // 🏗 Setup

  // 💪 Handlers
  const shapeStars = useMemo(() => createStarShapes(isOnCanvas), [isOnCanvas]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    shapeStars,
  };
}

// 🔏 Private Functions

/** A star dot's radius from its magnitude. */
function computeStarRadius(magnitude: number, factor: number): number {
  return Math.max(0.55, 2.9 - 0.34 * magnitude) * factor;
}

/** The star shapes over one canvas test. */
function createStarShapes(
  isOnCanvas: UseSkyfieldProjectionResult["isOnCanvas"],
): UseSkyfieldStarsResult["shapeStars"] {
  return (view, options) => starShapes(view, options, isOnCanvas);
}

/** The places in a sky's list of each color's stars, found once. */
function groupByColor(
  stars: SkyfieldView["stars"]["rows"],
): ReadonlyMap<string, readonly number[]> {
  const cached = STARS_BY_COLOR.get(stars);

  if (cached !== undefined) {
    return cached;
  }

  const groups = new Map<string, number[]>();

  for (const [index, { color }] of stars.entries()) {
    const group = groups.get(color) ?? [];

    group.push(index);
    groups.set(color, group);
  }

  STARS_BY_COLOR.set(stars, groups);

  return groups;
}

/** One color's stars on the canvas: a path of dots, then any Pleiades. */
function shapeColor(
  { frame, stars: { points, rows } }: SkyfieldView,
  {
    color,
    factor,
    indexes,
    isOnCanvas,
    options,
  }: Readonly<{
    color: string;
    factor: number;
    indexes: readonly number[];
    isOnCanvas: StarTools["isOnCanvas"];
    options: SkyfieldOptions;
  }>,
): SkyfieldShape[] {
  const circles: number[] = [];
  const pleiades: SkyfieldPath[] = [];
  // Moved to each star in turn, so none allocates.
  const place = { x: 0, y: 0 };

  for (const index of indexes) {
    const star = rows[index];
    // NaN, a star past the sky, falls on no canvas.
    place.x = Number(points[2 * index]);
    place.y = Number(points[2 * index + 1]);
    const radius = computeStarRadius(Number(star?.magnitude), factor);

    if (!star || !isOnCanvas(frame.viewport, place, radius)) {
      continue;
    }

    const { x, y } = place;

    if (options.interactive && PLEIADES.has(star.hipparcosNumber)) {
      // Tinted see-through and outlined, so overlapping ones read.
      pleiades.push({
        arcs: [{ moved: true, radius, x, y }],
        fill: {
          alpha: Number(PLEIADES_HIGHLIGHT_ATTRIBUTES["fill-opacity"]),
          color: PLEIADES_HIGHLIGHT_ATTRIBUTES.fill,
        },
        kind: "path",
        stroke: {
          alpha: 1,
          // As the lines before the stars leave it, so no notch shows.
          cap: "round",
          color: PLEIADES_HIGHLIGHT_ATTRIBUTES.stroke,
          width: Number(PLEIADES_HIGHLIGHT_ATTRIBUTES["stroke-width"]),
        },
      });
    } else {
      circles.push(x, y, radius);
    }
  }

  return [{ circles, color, kind: "dots" }, ...pleiades];
}

/** The soft glows behind bright stars. */
function shapeGlows(
  { frame, stars: { points, rows } }: SkyfieldView,
  factor: number,
  isOnCanvas: StarTools["isOnCanvas"],
): SkyfieldGlows {
  const circles: number[] = [];

  const place = { x: 0, y: 0 };

  // Keys, as entries() would allocate a pair for every star.
  for (const index of rows.keys()) {
    const magnitude = Number(rows[index]?.magnitude);

    if (magnitude >= GLOW_MAGNITUDE_LIMIT) {
      continue;
    }

    place.x = Number(points[2 * index]);
    place.y = Number(points[2 * index + 1]);
    const radius = computeStarRadius(magnitude, factor) * GLOW_RADIUS_FACTOR;

    if (isOnCanvas(frame.viewport, place, radius)) {
      circles.push(place.x, place.y, radius);
    }
  }

  return { circles, kind: "glows" };
}

/** The glows behind bright stars, then every star, one path per color. */
function starShapes(
  view: SkyfieldView,
  options: SkyfieldOptions,
  isOnCanvas: StarTools["isOnCanvas"],
): SkyfieldShape[] {
  const factor =
    options.starScale * (view.frame.tuning ? 2.4 : 1) * view.frame.zoom;
  const shapes: SkyfieldShape[] = [shapeGlows(view, factor, isOnCanvas)];

  for (const [color, indexes] of groupByColor(view.stars.rows)) {
    shapes.push(
      ...shapeColor(view, {
        color,
        factor,
        indexes,
        isOnCanvas,
        options,
      }),
    );
  }

  return shapes;
}
