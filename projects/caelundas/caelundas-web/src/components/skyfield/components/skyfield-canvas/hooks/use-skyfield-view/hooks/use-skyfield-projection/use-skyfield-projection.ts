import { useMemo } from "react";

import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../../../hooks/use-skyfield/projection-tables.constants";
import {
  BACKDROP_FIELD_OF_VIEW_DEGREES,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  OBLIQUITY_DEGREES,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../skyfield-canvas.constants";
import {
  EDGE_TOLERANCE,
  OUTER_DEGREES,
  POLAR_PROJECTIONS,
  POLAR_VIEW_OUTER_DEGREES,
  REFERENCE_SPAN,
  RING_MARGIN_PIXELS,
  TUNING_MARGIN_PIXELS,
} from "../../skyfield-projection.constants";

import { useFlatProjection } from "./hooks/use-flat-projection/use-flat-projection";

import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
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
  BackdropSettings,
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
  const {
    computeCylindricalBackdrop,
    computeEllipseBackdrop,
    computeEllipseEdge,
    computeFlatView,
    computeRectangleEdge,
    crossesEllipseSeam,
    measureRadian,
    projectOntoCylinder,
    projectOntoEllipse,
    unprojectFromCylinder,
    unprojectFromEllipse,
  } = useFlatProjection();
  const projection = useMemo(() => {
    const cylinder: FlatMap = {
      computeBackdropView: computeCylindricalBackdrop,
      computeMapEdge: computeRectangleEdge,
      // More than half the map's width: the other way round is shorter.
      crossesSeam: (frame, from, to) =>
        Math.abs(from.x - to.x) > Math.PI * measureRadian(frame),
      measurePixelsPerRadian: measureRadian,
      projectCoordinates: projectOntoCylinder,
      unprojectScreenPoint: unprojectFromCylinder,
    };
    const ellipse: FlatMap = {
      computeBackdropView: computeEllipseBackdrop,
      computeMapEdge: computeEllipseEdge,
      crossesSeam: crossesEllipseSeam,
      measurePixelsPerRadian: () => 0,
      projectCoordinates: projectOntoEllipse,
      unprojectScreenPoint: unprojectFromEllipse,
    };
    const mapOf = (name: SkyfieldProjectionName): FlatMap =>
      SKYFIELD_PROJECTION_FAMILIES[name] === "ellipse" ? ellipse : cylinder;
    const projectCoordinates: UseSkyfieldProjectionResult["projectCoordinates"] =
      (frame, coordinates) =>
        isPolar(frame.projection)
          ? projectAboutPole(
              frame,
              POLAR_PROJECTIONS[frame.projection],
              coordinates,
            )
          : mapOf(frame.projection).projectCoordinates(frame, coordinates);

    return {
      computeBackdropView: (link, viewport) => {
        const settings = { ...link, ...measureEclipticBand(link) };

        return isPolar(settings.projection)
          ? computePolarBackdrop(settings, settings.projection, viewport)
          : mapOf(settings.projection).computeBackdropView(settings, viewport);
      },
      computeCameraView: (camera, viewport, settings) =>
        isPolar(settings.projection)
          ? computePolarView(camera, viewport, {
              ...settings,
              projection: settings.projection,
            })
          : computeFlatView(camera, viewport, settings),
      computeMapEdge: (frame) =>
        isPolar(frame.projection)
          ? computeCircleEdge(frame, POLAR_PROJECTIONS[frame.projection])
          : mapOf(frame.projection).computeMapEdge(frame),
      crossesSeam: (frame, from, to) =>
        !isPolar(frame.projection) &&
        mapOf(frame.projection).crossesSeam(frame, from, to),
      measurePixelsPerRadian: (frame) =>
        isPolar(frame.projection)
          ? frame.center.y - frame.origin.y
          : mapOf(frame.projection).measurePixelsPerRadian(frame),
      projectCoordinates,
      projectSkyPoint: (frame, [rightAscensionHours, declinationDegrees]) => {
        const [x = Number.NaN, y = Number.NaN] = projectCoordinates(
          frame,
          Float64Array.of(rightAscensionHours, declinationDegrees),
        );

        return Number.isNaN(x) ? undefined : { x, y };
      },
      unprojectScreenPoint: (frame, point) =>
        isPolar(frame.projection)
          ? unprojectAboutPole(
              frame,
              POLAR_PROJECTIONS[frame.projection],
              point,
            )
          : mapOf(frame.projection).unprojectScreenPoint(frame, point),
    } satisfies Partial<UseSkyfieldProjectionResult>;
  }, [
    computeCylindricalBackdrop,
    computeEllipseBackdrop,
    computeEllipseEdge,
    computeFlatView,
    computeRectangleEdge,
    crossesEllipseSeam,
    measureRadian,
    projectOntoCylinder,
    projectOntoEllipse,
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
    computeEclipticLongitude,
    computeTuningView,
    createPlaneFrame,
    isOnCanvas,
  };
}

// 🔏 Private Functions

/** The view part of the way through a glide, slow at both ends, turning the shorter way at the start and keeping to it. */
function blendFrames(
  transition: SkyfieldTransition | undefined,
  to: SkyfieldFrame,
): SkyfieldFrame {
  if (transition === undefined) {
    return to;
  }

  const { from, progress } = transition;
  const eased = progress ** 2 * (3 - 2 * progress);
  const rest = 1 - eased;
  const turn = to.rotationDegrees - from.rotationDegrees;

  // The goal moves too: the turn nearest the last never flips to the other way.
  transition.turnDegrees =
    turn - 360 * Math.round((turn - transition.turnDegrees) / 360);

  const reach = Math.max(from.outerPolarDegrees, to.outerPolarDegrees);

  return {
    ...to,
    centerDeclinationDegrees:
      from.centerDeclinationDegrees * rest +
      to.centerDeclinationDegrees * eased,
    origin: {
      x: from.origin.x * rest + to.origin.x * eased,
      y: from.origin.y * rest + to.origin.y * eased,
    },
    // The backdrop reaches farther than a half-sky map can draw.
    outerPolarDegrees: isPolar(to.projection)
      ? Math.min(reach, POLAR_PROJECTIONS[to.projection].maximumPolarDegrees)
      : reach,
    rotationDegrees: from.rotationDegrees + transition.turnDegrees * eased,
    scale: from.scale ** rest * to.scale ** eased,
    standardParallelDegrees:
      from.standardParallelDegrees * rest + to.standardParallelDegrees * eased,
    zoom: from.zoom ** rest * to.zoom ** eased,
  };
}

/** A plane turned to a sky point, and centered on it if cylindrical; a polar one stays about its pole. */
function centerPlaneFrame(
  plane: SkyfieldFrame,
  [rightAscensionHours, declinationDegrees]: SkyPoint,
): SkyfieldFrame {
  return isPolar(plane.projection)
    ? plane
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

/** The backdrop about a pole: its band of the ecliptic spans the window's height, stopping at the map's edge. */
function computePolarBackdrop(
  settings: BackdropSettings,
  projection: SkyfieldPolarProjectionName,
  viewport: Viewport,
): SkyfieldFrame {
  // No helpers below: the camera loop is at the call depth limit.
  const { declinationDegrees, pole, reachDegrees } = settings;
  const { angleShare, maximumPolarDegrees, toRadius } =
    POLAR_PROJECTIONS[projection];
  const bottomPolar = Math.min(
    maximumPolarDegrees,
    90 -
      (pole === "north" ? declinationDegrees : -declinationDegrees) +
      reachDegrees,
  );
  // The radii of the two edges, at a scale of 1.
  const share = RADIANS_PER_DEGREE * angleShare;
  const top =
    toRadius((bottomPolar - 2 * reachDegrees) * share) / (2 * angleShare);
  const bottom = toRadius(bottomPolar * share) / (2 * angleShare);
  const scale = viewport.height / (bottom - top);

  return {
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    centerDeclinationDegrees: 0,
    origin: { x: viewport.width / 2, y: -scale * top },
    outerPolarDegrees: maximumPolarDegrees,
    pole,
    projection,
    rotationDegrees: -settings.siderealDegrees,
    scale,
    standardParallelDegrees: settings.standardParallelDegrees,
    viewport,
    zoom: 1,
  };
}

/** The camera's view, zoomed about the screen centre's altitude, which stops at the map's edge. */
function computePolarView(
  camera: Readonly<SkyfieldCameraPose>,
  viewport: Viewport,
  settings: Readonly<{ projection: SkyfieldPolarProjectionName }> &
    SkyfieldMapSettings,
): SkyfieldFrame {
  const scale = (camera.zoom * viewport.height) / REFERENCE_SPAN;
  // No helpers below: the camera loop is at the call depth limit.
  const center = { x: viewport.width / 2, y: viewport.height / 2 };
  const { angleShare, maximumPolarDegrees, toRadius } =
    POLAR_PROJECTIONS[settings.projection];
  const centerPolar = Math.max(
    -maximumPolarDegrees,
    Math.min(maximumPolarDegrees, 90 - camera.altitudeDegrees),
  );
  const radius =
    (scale * toRadius(centerPolar * RADIANS_PER_DEGREE * angleShare)) /
    (2 * angleShare);

  return {
    center,
    centerDeclinationDegrees: 0,
    origin: { x: center.x, y: center.y - radius },
    outerPolarDegrees: Math.min(POLAR_VIEW_OUTER_DEGREES, maximumPolarDegrees),
    pole: settings.pole,
    projection: settings.projection,
    rotationDegrees: -(
      settings.siderealDegrees +
      (camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ),
    scale,
    standardParallelDegrees: settings.standardParallelDegrees,
    viewport,
    zoom: camera.zoom,
  };
}

/** The backdrop zoomed out until its whole star ring fits the window, on a square of its background. */
function computeTuningView(
  backdrop: SkyfieldFrame,
  background: string,
): { background: string; frame: SkyfieldFrame } {
  // Only a map about a pole has a ring to tune.
  if (!isPolar(backdrop.projection)) {
    return { background, frame: backdrop };
  }

  const { origin, viewport } = backdrop;
  // The ring passes the window's farthest corner, and its nearest edge.
  const outer =
    Math.hypot(viewport.width / 2, viewport.height - origin.y) +
    RING_MARGIN_PIXELS;
  const inner = Math.max(0, -origin.y - RING_MARGIN_PIXELS);
  const smaller = Math.min(viewport.width, viewport.height);
  const side = `${String(smaller)}px`;
  const fit = smaller / (2 * (outer + TUNING_MARGIN_PIXELS));

  return {
    background: `${background} center / ${side} ${side} no-repeat`,
    frame: {
      ...backdrop,
      origin: backdrop.center,
      scale: backdrop.scale * fit,
      tuning: { backdrop, inner: inner * fit, outer: outer * fit },
      zoom: fit,
    },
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
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    centerDeclinationDegrees: 0,
    origin: { x: 0, y: 0 },
    outerPolarDegrees: OUTER_DEGREES,
    pole,
    projection,
    rotationDegrees: 0,
    scale: viewport.height / REFERENCE_SPAN,
    standardParallelDegrees,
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

/** The band of sky a backdrop spans: the ecliptic's declination in the window's middle, and how far either way. */
function measureEclipticBand({
  siderealDegrees,
  verticalFieldOfViewDegrees,
}: Parameters<UseSkyfieldProjectionResult["computeBackdropView"]>[0]): Pick<
  BackdropSettings,
  "declinationDegrees" | "reachDegrees"
> {
  const fieldOfView =
    (BACKDROP_FIELD_OF_VIEW_DEGREES * verticalFieldOfViewDegrees) /
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees;

  return {
    // The window's middle is half a turn from hour 0.
    declinationDegrees:
      Math.atan(
        -Math.tan(OBLIQUITY_DEGREES * RADIANS_PER_DEGREE) *
          Math.sin(siderealDegrees * RADIANS_PER_DEGREE),
      ) / RADIANS_PER_DEGREE,
    reachDegrees: Math.min(90, Math.max(2, fieldOfView)) / 2,
  };
}

/** Each hour and degree pair's x and y; NaN where not drawn. Hours run clockwise about the north pole, reversed about the south. */
function projectAboutPole(
  frame: SkyfieldFrame,
  // Read once: this runs for every star of every frame.
  { angleShare, maximumPolarDegrees, toRadius }: PolarProjection,
  coordinates: Float64Array,
): Float64Array {
  const { origin, rotationDegrees, scale } = frame;
  const outerPolar = Math.min(frame.outerPolarDegrees, maximumPolarDegrees);
  const poleSign = frame.pole === "north" ? 1 : -1;
  const { inner, outer } = frame.tuning ?? {
    inner: Number.NEGATIVE_INFINITY,
    outer: Number.POSITIVE_INFINITY,
  };
  const points = new Float64Array(coordinates.length).fill(Number.NaN);

  for (let index = 0; index < coordinates.length; index += 2) {
    const polar = 90 - poleSign * Number(coordinates[index + 1]);
    const radius =
      (scale * toRadius(polar * RADIANS_PER_DEGREE * angleShare)) /
      (2 * angleShare);

    if (polar <= outerPolar && radius >= inner && radius <= outer) {
      const angle =
        (Number(coordinates[index]) * 15 + rotationDegrees) *
        RADIANS_PER_DEGREE;

      points[index] = origin.x + poleSign * radius * Math.sin(angle);
      points[index + 1] = origin.y - radius * Math.cos(angle);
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
