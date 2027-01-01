import { useMemo } from "react";

import {
  SKYFIELD_HALF_MAPS,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../../hooks/use-skyfield/projection-tables.constants";
import {
  DEFAULT_OBSERVER,
  OBLIQUITY_DEGREES,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../skyfield-canvas.constants";
import {
  EDGE_TOLERANCE,
  OUTER_DEGREES,
  POLAR_PROJECTIONS,
  POLAR_VIEW_OUTER_DEGREES,
  REFERENCE_SPAN,
} from "../../skyfield-projection.constants";

import { useFlatProjection } from "./hooks/use-flat-projection/use-flat-projection";
import { useSkyfieldBackdrop } from "./hooks/use-skyfield-backdrop/use-skyfield-backdrop";
import { useSkyfieldBlend } from "./hooks/use-skyfield-blend/use-skyfield-blend";
import { useSkyfieldOrientation } from "./hooks/use-skyfield-orientation/use-skyfield-orientation";

import type {
  SkyfieldCameraPose,
  SkyfieldPolarProjectionName,
  SkyfieldProjectionName,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  PolarProjection,
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../use-skyfield-view.types";
import type {
  FlatMap,
  SkyfieldMapSettings,
  UseSkyfieldProjectionResult,
} from "./use-skyfield-projection.types";

// 🧩 Hook

/**
 * Gives the projections between the sky and the screen, each family's own behind one set of functions.
 */
export function useSkyfieldProjection(): UseSkyfieldProjectionResult {
  // 🪝 Hooks
  const { computeBackdropView, computeTuningView, measurePixelsPerRadian } =
    useSkyfieldBackdrop();
  const { blendFrames, blendMap } = useSkyfieldBlend();
  const { aimVectors, restorePoint, tiltCoordinates } =
    useSkyfieldOrientation();
  const {
    computeEllipseEdge,
    computeFlatView,
    computeRectangleEdge,
    cutAtSeam,
    projectOntoCylinder,
    projectOntoEllipse,
    unprojectFromCylinder,
    unprojectFromEllipse,
  } = useFlatProjection();
  const projection = useMemo(() => {
    const cylinder: FlatMap = {
      computeMapEdge: computeRectangleEdge,
      projectCoordinates: projectOntoCylinder,
      unprojectScreenPoint: unprojectFromCylinder,
    };
    const ellipse: FlatMap = {
      computeMapEdge: computeEllipseEdge,
      projectCoordinates: projectOntoEllipse,
      unprojectScreenPoint: unprojectFromEllipse,
    };
    const mapOf = (name: SkyfieldProjectionName): FlatMap =>
      SKYFIELD_PROJECTION_FAMILIES[name] === "ellipse" ? ellipse : cylinder;
    const projectOntoMap: UseSkyfieldProjectionResult["projectCoordinates"] = (
      frame,
      coordinates,
    ) => {
      const tilted = tiltCoordinates(frame, coordinates);

      if (!isPolar(frame.projection)) {
        return mapOf(frame.projection).projectCoordinates(frame, tilted);
      }

      const polar = POLAR_PROJECTIONS[frame.projection];

      return frame.aimDegrees === 0
        ? projectAboutPole(frame, polar, tilted)
        : projectAimed(frame, polar, aimVectors(frame, tilted));
    };
    const blended = blendMap({
      computeMapEdge: (frame) =>
        isPolar(frame.projection)
          ? computeCircleEdge(frame, POLAR_PROJECTIONS[frame.projection])
          : mapOf(frame.projection).computeMapEdge(frame),
      cutAtSeam: (frame, from, to) =>
        isPolar(frame.projection) ? undefined : cutAtSeam(frame, from, to),
      projectCoordinates: projectOntoMap,
    });

    return {
      ...blended,
      computeCameraView: (camera, viewport, settings) =>
        isPolar(settings.projection)
          ? computePolarView(camera, viewport, {
              ...settings,
              projection: settings.projection,
            })
          : computeFlatView(camera, viewport, settings),
      projectSkyPoint: (frame, [rightAscensionHours, declinationDegrees]) => {
        const [x = Number.NaN, y = Number.NaN] = blended.projectCoordinates(
          frame,
          Float64Array.of(rightAscensionHours, declinationDegrees),
        );

        return Number.isNaN(x) ? undefined : { x, y };
      },
      unprojectScreenPoint: (frame, point) => {
        const place = isPolar(frame.projection)
          ? unprojectAboutPole(
              frame,
              POLAR_PROJECTIONS[frame.projection],
              point,
            )
          : mapOf(frame.projection).unprojectScreenPoint(frame, point);

        return place && restorePoint(frame, place);
      },
    } satisfies Partial<UseSkyfieldProjectionResult>;
  }, [
    aimVectors,
    blendMap,
    computeEllipseEdge,
    computeFlatView,
    computeRectangleEdge,
    cutAtSeam,
    projectOntoCylinder,
    projectOntoEllipse,
    restorePoint,
    tiltCoordinates,
    unprojectFromCylinder,
    unprojectFromEllipse,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...projection,
    blendFrames,
    centerPlaneFrame,
    computeBackdropView,
    computeEclipticLongitude,
    computeTuningView,
    createPlaneFrame,
    isOnCanvas,
    measurePixelsPerRadian,
  };
}

// 🔏 Private Functions

/** A polar plane aimed at some sky points' middle, nearer its pole as they spread if it shows over half the sky. */
function aimPlaneFrame(
  plane: SkyfieldFrame,
  points: readonly SkyPoint[],
): SkyfieldFrame {
  let first = 0;
  let second = 0;
  let up = 0;

  for (const [hours, degrees] of points) {
    const ascension = hours * 15 * RADIANS_PER_DEGREE;
    const declination = degrees * RADIANS_PER_DEGREE;

    first += (Math.cos(declination) * Math.cos(ascension)) / points.length;
    second += (Math.cos(declination) * Math.sin(ascension)) / points.length;
    up += Math.sin(declination) / points.length;
  }

  up *= plane.pole === "north" ? 1 : -1;

  // Opposite bodies have no middle: without this the view would swing as they cross.
  // Half the sky holds them from their middle alone.
  const spread = SKYFIELD_HALF_MAPS.includes(plane.projection)
    ? 0
    : Math.max(0, 1 - Math.hypot(first, second, up));

  return {
    ...plane,
    aimDegrees:
      Math.atan2(Math.hypot(first, second), up + spread ** 4 / 2) /
      RADIANS_PER_DEGREE,
    rotationDegrees: 180 - Math.atan2(second, first) / RADIANS_PER_DEGREE,
  };
}

/** A polar plane aimed at some sky points' middle, or a flat one turned to the first, and centered on it if cylindrical. */
function centerPlaneFrame(
  plane: SkyfieldFrame,
  points: readonly SkyPoint[],
): SkyfieldFrame {
  const [[rightAscensionHours, declinationDegrees] = [0, 0]] = points;

  return isPolar(plane.projection)
    ? aimPlaneFrame(plane, points)
    : {
        ...plane,
        centerDeclinationDegrees:
          SKYFIELD_PROJECTION_FAMILIES[plane.projection] === "cylindrical"
            ? declinationDegrees
            : 0,
        rotationDegrees: 180 - rightAscensionHours * 15,
      };
}

/** The circle about the pole a map ends at. */
function computeCircleEdge(
  { outerPolarDegrees, scale }: SkyfieldFrame,
  { angleShare, maximumPolarDegrees, toRadius }: PolarProjection,
): SkyfieldMapEdge {
  // A glide from the backdrop draws farther than the map it arrives at.
  const edgePolar = Math.min(
    outerPolarDegrees,
    POLAR_VIEW_OUTER_DEGREES,
    maximumPolarDegrees,
  );
  const radius =
    (scale * toRadius(edgePolar * RADIANS_PER_DEGREE * angleShare)) /
    (2 * angleShare);

  return { halfHeight: radius, halfWidth: radius, isRectangle: false };
}

/** The ecliptic longitude in degrees of a point of the sky. */
function computeEclipticLongitude([hours, degrees]: SkyPoint): number {
  const ascension = hours * 15 * RADIANS_PER_DEGREE;
  const obliquity = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;

  return (
    Math.atan2(
      Math.sin(ascension) * Math.cos(obliquity) +
        Math.tan(degrees * RADIANS_PER_DEGREE) * Math.sin(obliquity),
      Math.cos(ascension),
    ) / RADIANS_PER_DEGREE
  );
}

/** The camera's view, drawn about the point of the sky in the middle of the window. */
function computePolarView(
  camera: Readonly<SkyfieldCameraPose>,
  viewport: Viewport,
  settings: Readonly<{ projection: SkyfieldPolarProjectionName }> &
    SkyfieldMapSettings,
): SkyfieldFrame {
  const center = { x: viewport.width / 2, y: viewport.height / 2 };
  const { maximumPolarDegrees } = POLAR_PROJECTIONS[settings.projection];

  return {
    aimDegrees: 90 - camera.altitudeDegrees,
    center,
    centerDeclinationDegrees: 0,
    origin: center,
    outerPolarDegrees: Math.min(POLAR_VIEW_OUTER_DEGREES, maximumPolarDegrees),
    pole: settings.pole,
    projection: settings.projection,
    rotationDegrees: -(
      settings.siderealDegrees +
      (camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ),
    scale: (camera.zoom * viewport.height) / REFERENCE_SPAN,
    standardParallelDegrees: settings.standardParallelDegrees,
    tiltDegrees: 0,
    viewport,
    zoom: camera.zoom,
  };
}

/** The unturned plane at zoom 1 about the pole that targets are framed on, and bodies eased on by default. */
function createPlaneFrame(
  viewport: Viewport,
  {
    pole = "north",
    projection = "stereographic",
    standardParallelDegrees = 0,
  }: Readonly<
    Partial<
      Pick<SkyfieldFrame, "pole" | "projection" | "standardParallelDegrees">
    >
  > = {},
): SkyfieldFrame {
  return {
    aimDegrees: 0,
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    centerDeclinationDegrees: 0,
    origin: { x: 0, y: 0 },
    outerPolarDegrees: OUTER_DEGREES,
    pole,
    projection,
    rotationDegrees: 0,
    scale: viewport.height / REFERENCE_SPAN,
    standardParallelDegrees,
    tiltDegrees: 0,
    viewport,
    zoom: 1,
  };
}

/** Whether anything within a reach of a place falls on the canvas. */
function isOnCanvas(
  { height, width }: Viewport,
  { x, y }: ScreenPoint,
  reach: number,
): boolean {
  return (
    x >= -reach && y >= -reach && x <= width + reach && y <= height + reach
  );
}

/** Whether a map is drawn about a pole. */
function isPolar(
  projection: SkyfieldProjectionName,
): projection is SkyfieldPolarProjectionName {
  return SKYFIELD_PROJECTION_FAMILIES[projection] === "polar";
}

/** Each hour and degree pair's x and y; NaN where not drawn. Hours run clockwise about the north pole, reversed about the south. */
function projectAboutPole(
  frame: SkyfieldFrame,
  // Read once: this runs for every star of every frame.
  { angleShare, maximumPolarDegrees, toRadius }: PolarProjection,
  coordinates: Float64Array,
): Float64Array {
  const { origin, rotationDegrees, scale, spillShare = 0 } = frame;
  const outerPolar = Math.min(frame.outerPolarDegrees, maximumPolarDegrees);
  const farthest = outerPolar + (180 - outerPolar) * spillShare;
  const poleSign = frame.pole === "north" ? 1 : -1;
  const { inner, outer } = frame.tuning ?? {
    inner: Number.NEGATIVE_INFINITY,
    outer: Number.POSITIVE_INFINITY,
  };
  const points = new Float64Array(coordinates.length).fill(Number.NaN);

  for (let index = 0; index < coordinates.length; index += 2) {
    const polar = 90 - poleSign * Number(coordinates[index + 1]);
    const radius =
      (scale *
        toRadius(
          Math.min(polar, outerPolar) * RADIANS_PER_DEGREE * angleShare,
        )) /
      (2 * angleShare);

    if (polar <= farthest && radius >= inner && radius <= outer) {
      const angle =
        (Number(coordinates[index]) * 15 + rotationDegrees) *
        RADIANS_PER_DEGREE;

      points[index] = origin.x + poleSign * radius * Math.sin(angle);
      points[index + 1] = origin.y - radius * Math.cos(angle);
    }
  }

  return points;
}

/** Each aimed unit vector's x and y; NaN where not drawn. */
function projectAimed(
  { origin, outerPolarDegrees, pole, scale, spillShare = 0 }: SkyfieldFrame,
  { angleShare, maximumPolarDegrees, toRadius }: PolarProjection,
  vectors: Float64Array,
): Float64Array {
  const outer =
    Math.min(outerPolarDegrees, maximumPolarDegrees) * RADIANS_PER_DEGREE;
  const farthest = outer + (Math.PI - outer) * spillShare;
  const poleSign = pole === "north" ? 1 : -1;
  const points = new Float64Array((vectors.length / 3) * 2).fill(Number.NaN);

  for (let index = 0; index < vectors.length; index += 3) {
    const down = Number(vectors[index]);
    const east = Number(vectors[index + 1]);
    const level = Math.hypot(down, east);
    const polar = Math.atan2(level, poleSign * Number(vectors[index + 2]));

    if (polar <= farthest) {
      // Every map is true to scale at its pole.
      const stretch =
        level === 0
          ? scale / 2
          : (scale * toRadius(Math.min(polar, outer) * angleShare)) /
            (2 * angleShare * level);

      points[(index / 3) * 2] = origin.x - poleSign * stretch * east;
      points[(index / 3) * 2 + 1] = origin.y + stretch * down;
    }
  }

  return points;
}

/** The point of the sky drawn at a place on the screen, if any. */
function unprojectAboutPole(
  frame: SkyfieldFrame,
  { angleShare, maximumPolarDegrees, toAngle, toRadius }: PolarProjection,
  point: ScreenPoint,
): SkyPoint | undefined {
  const poleSign = frame.pole === "north" ? 1 : -1;
  const x = poleSign * (point.x - frame.origin.x);
  const y = point.y - frame.origin.y;
  const radius = (2 * angleShare * Math.hypot(x, y)) / frame.scale;
  const edge = toRadius(
    Math.min(frame.outerPolarDegrees, maximumPolarDegrees) *
      RADIANS_PER_DEGREE *
      angleShare,
  );

  if (radius > edge * (1 + EDGE_TOLERANCE)) {
    return undefined;
  }

  // Rounding can put the edge's own points just past it.
  const polar =
    toAngle(Math.min(radius, edge)) / angleShare / RADIANS_PER_DEGREE;
  const degrees =
    Math.atan2(x, -y) / RADIANS_PER_DEGREE - frame.rotationDegrees;

  return [(((degrees / 15) % 24) + 24) % 24, poleSign * (90 - polar)];
}
