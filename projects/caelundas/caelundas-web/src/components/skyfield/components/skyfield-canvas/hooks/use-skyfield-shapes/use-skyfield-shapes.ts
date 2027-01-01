import { useMemo } from "react";

import { useSkyfieldMarks } from "../use-skyfield-marks/use-skyfield-marks";
import { useSkyfieldProjection } from "../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";

import {
  GLOW_MAGNITUDE_LIMIT,
  GLOW_RADIUS_FACTOR,
  PLEIADES,
  PLEIADES_HIGHLIGHT_ATTRIBUTES,
  STARS_BY_COLOR,
} from "./skyfield-shapes.constants";

import type { SkyfieldOptions } from "../../../../hooks/use-skyfield/use-skyfield.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type {
  GridStrokes,
  SkyfieldGlows,
  SkyfieldPath,
  SkyfieldShape,
  StarCanvas,
  UseSkyfieldShapesProperties,
  UseSkyfieldShapesResult,
} from "./use-skyfield-shapes.types";

// 🧩 Hook

/**
 * The sky's shapes, again only when the view or its look changes.
 */
export function useSkyfieldShapes(
  properties: Readonly<UseSkyfieldShapesProperties>,
): UseSkyfieldShapesResult {
  const { bodyShapes, highlight, options, view, wheelShapes } = properties;

  // 🪝 Hooks
  const { computeStrokeScale, scaleStroke, shapeCurves } = useSkyfieldMarks();
  const { isOnCanvas } = useSkyfieldProjection();
  const shapes = useMemo(() => {
    const strokes = { computeStrokeScale, scaleStroke, shapeCurves };

    return [
      ...groundShapes(view, options, strokes),
      ...wheelShapes,
      ...figureShapes(view, options, { ...strokes, highlight }),
      ...starShapes(view, options, isOnCanvas),
      ...bodyShapes,
    ];
  }, [
    bodyShapes,
    computeStrokeScale,
    highlight,
    isOnCanvas,
    options,
    scaleStroke,
    shapeCurves,
    view,
    wheelShapes,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { shapes };
}

// 🔏 Private Functions

/** A star dot's radius from its magnitude. */
function computeStarRadius(magnitude: number, factor: number): number {
  return Math.max(0.55, 2.9 - 0.34 * magnitude) * factor;
}

/** The constellation figures, the hovered one brighter. */
function figureShapes(
  { figures, frame }: SkyfieldView,
  options: SkyfieldOptions,
  {
    computeStrokeScale,
    highlight,
    scaleStroke,
    shapeCurves,
  }: Readonly<GridStrokes & { highlight: string | undefined }>,
): SkyfieldShape[] {
  if (!options.lines) {
    return [];
  }

  const scale = computeStrokeScale(frame);
  const plain = {
    alpha: options.lineOpacity,
    cap: "round",
    color: options.lineColor,
    join: "round",
    width: options.lineWidth,
  } as const;
  const hovered = /^constellation:(.+)$/u.exec(highlight ?? "")?.[1];

  return [
    ...shapeCurves(
      figures.filter(({ row }) => row.designation !== hovered),
      scaleStroke(plain, scale),
    ),
    ...shapeCurves(
      figures.filter(({ row }) => row.designation === hovered),
      scaleStroke({ ...plain, alpha: 0.95, width: 2.2 }, scale),
    ),
  ];
}

/**
 * The map edge, the ecliptic, the shared constellation borders and the
 * ticks or pie meridians between signs.
 */
function groundShapes(
  view: SkyfieldView,
  options: SkyfieldOptions,
  { computeStrokeScale, scaleStroke, shapeCurves }: Readonly<GridStrokes>,
): SkyfieldShape[] {
  const scale = computeStrokeScale(view.frame);
  const shapes: SkyfieldShape[] = [];
  const ecliptic = {
    alpha: options.eclipticOpacity,
    cap: "round",
    color: options.eclipticColor,
    dash: [6, 4],
    width: options.eclipticWidth,
  } as const;

  // The tuning view's rings end it before the map does.
  if (options.interactive && view.frame.tuning === undefined) {
    shapes.push({
      ...outlineMap(view),
      kind: "path",
      stroke: scaleStroke(
        { ...ecliptic, alpha: Math.max(options.eclipticOpacity, 0.25) },
        scale,
      ),
    });
  }

  if (options.ecliptic) {
    shapes.push(...shapeCurves(view.ecliptic, scaleStroke(ecliptic, scale)));
  }

  if (options.boundaries) {
    shapes.push(
      ...shapeCurves(
        view.borders,
        scaleStroke(
          {
            alpha: options.boundaryOpacity,
            cap: "round",
            color: options.boundaryColor,
            dash: [2, 4],
            join: "round",
            width: options.boundaryWidth,
          },
          scale,
        ),
      ),
    );
  }

  const opacity = options.signPie
    ? Math.max(options.eclipticOpacity * 1.8, 0.28)
    : Math.max(options.eclipticOpacity * 3, 0.6);

  shapes.push(
    ...shapeCurves(
      view.signBoundaries,
      scaleStroke(
        {
          alpha: Math.min(1, opacity),
          cap: "round",
          color: options.eclipticColor,
          dash: options.signPie ? [4, 6] : undefined,
          width: options.signPie
            ? Math.max(options.eclipticWidth, 1)
            : Math.max(options.eclipticWidth * 1.4, 1.4),
        },
        scale,
      ),
    ),
  );

  return shapes;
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

/** The outline a map ends at: a rectangle, a circle or an ellipse, or a line between two of them. */
function outlineMap({
  frame: { origin },
  mapEdge: { halfHeight, halfWidth, isRectangle, outline },
}: SkyfieldView): Pick<SkyfieldPath, "arcs" | "closed" | "runs"> {
  if (outline !== undefined) {
    return { closed: true, runs: [outline] };
  }

  if (!isRectangle) {
    return {
      arcs: [
        {
          ...origin,
          radius: halfHeight,
          ...(halfWidth !== halfHeight && { radiusX: halfWidth }),
        },
      ],
    };
  }

  const left = origin.x - halfWidth;
  const right = origin.x + halfWidth;
  const top = origin.y - halfHeight;
  const bottom = origin.y + halfHeight;

  return {
    closed: true,
    runs: [
      [
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom },
      ],
    ],
  };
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
    isOnCanvas: StarCanvas["isOnCanvas"];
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
  isOnCanvas: StarCanvas["isOnCanvas"],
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
  isOnCanvas: StarCanvas["isOnCanvas"],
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
