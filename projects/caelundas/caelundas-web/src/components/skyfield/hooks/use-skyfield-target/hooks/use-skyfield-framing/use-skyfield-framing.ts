import { useMemo } from "react";

import { useSkyfieldProjection } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { normalizeSlug } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  WIDEST_FIELDS_OF_VIEW,
  ZODIAC_SIGNS,
} from "../../../use-skyfield/skyfield.constants";
import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_FITTED_MINIMUM_FIELD_OF_VIEW,
  SKYFIELD_TARGET_FIELDS_OF_VIEW,
  SKYFIELD_WHOLE_SKY_FITS,
} from "../../use-skyfield-target.constants";

import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldBodyPoint,
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
  SkyfieldProjectionFamily,
} from "../../../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldLocateContext,
  SkyfieldTarget,
} from "../../use-skyfield-target.types";
import type {
  FramingProjection,
  UseSkyfieldFramingResult,
} from "./use-skyfield-framing.types";

// 🧩 Hook

/**
 * Finds a target on the sky and the camera pose centering it.
 */
export function useSkyfieldFraming(): UseSkyfieldFramingResult {
  // 🪝 Hooks
  const { clampNumber, eclipticToEquatorial } = useSkyfieldGeometry();
  const {
    centerPlaneFrame,
    computeMapEdge,
    projectSkyPoint,
    unprojectScreenPoint,
  } = useSkyfieldProjection();

  // 🏗 Setup
  // Inline closures: a factory call here would pass the call depth limit.
  const framing = useMemo(() => {
    const projection = {
      centerPlaneFrame,
      clampNumber,
      computeMapEdge,
      eclipticToEquatorial,
      projectSkyPoint,
      unprojectScreenPoint,
    };

    return {
      frameSkyfieldTarget: (
        target: SkyfieldTarget,
        context: SkyfieldFramingContext,
      ): SkyfieldCameraPose | undefined =>
        frameTarget(projection, target, context),
      locateSkyfieldTarget: (
        target: SkyfieldTarget,
        context: SkyfieldLocateContext,
      ): readonly SkyfieldBodyPoint[] | undefined =>
        locateTarget(projection, target, context)?.points,
    };
  }, [
    centerPlaneFrame,
    clampNumber,
    computeMapEdge,
    eclipticToEquatorial,
    projectSkyPoint,
    unprojectScreenPoint,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...framing,
    listTargetBodySlugs,
  };
}

// 🔏 Private Functions

/** The camera pose centering a target, or nothing when it is not on the sky. */
function frameTarget(
  projection: Readonly<FramingProjection>,
  target: SkyfieldTarget,
  context: SkyfieldFramingContext,
): SkyfieldCameraPose | undefined {
  const located = locateTarget(projection, target, context);

  if (located === undefined) {
    return undefined;
  }

  const { plane, points } = located;
  const center = {
    x: middle(points.map((point) => point.x)),
    y: middle(points.map((point) => point.y)),
  };
  const middlePoint = projection.unprojectScreenPoint(plane, center);

  if (middlePoint === undefined) {
    return undefined;
  }

  const [rightAscensionHours, declinationDegrees] = middlePoint;
  const longitude =
    DEFAULT_OBSERVER.longitudeDegrees +
    rightAscensionHours * 15 -
    180 -
    context.siderealDegrees;

  const { maximum, minimum } = SKYFIELD_ALTITUDES[plane.projection];
  const isAboutSouth =
    SKYFIELD_PROJECTION_FAMILIES[plane.projection] === "polar" &&
    plane.pole === "south";

  return {
    // Counted up to the pole in the middle of the map, if there is one.
    altitudeDegrees: projection.clampNumber(
      isAboutSouth ? -declinationDegrees : declinationDegrees,
      minimum,
      maximum,
    ),
    // Wrapped but not rounded: a view that follows would step visibly.
    longitudeDegrees: ((((longitude + 180) % 360) + 360) % 360) - 180,
    zoom: zoomFor(target, {
      // An ellipse keeps its equator across the middle.
      center:
        SKYFIELD_PROJECTION_FAMILIES[plane.projection] === "ellipse"
          ? { ...center, y: plane.origin.y }
          : center,
      plane,
      points,
      projection,
    }),
  };
}

/** The longitudes a target covers along the ecliptic, a season every 5°. */
function listEclipticLongitudes(target: SkyfieldTarget): readonly number[] {
  if (target.kind === "apsis") {
    return [SKYFIELD_APSIDES[target.slug].longitudeDegrees];
  }

  if (target.kind === "sign") {
    return ZODIAC_SIGNS.filter((sign) => sign.slug === target.slug).map(
      (sign) => sign.midpointLongitude,
    );
  }

  if (target.kind !== "division" && target.kind !== "season") {
    return [];
  }

  // No nested callbacks: the camera frames from its loop, near the depth limit.
  const division = SKYFIELD_DIVISIONS.find(({ slug }) => slug === target.slug);

  if (division === undefined) {
    return [];
  }

  return target.kind === "division"
    ? [division.longitudeDegrees]
    : Array.from(
        { length: 19 },
        (_, step) => division.longitudeDegrees + step * 5,
      );
}

/** The sky points of a target that does not move among the stars. */
function listFixedPoints(
  target: SkyfieldTarget,
  context: SkyfieldLocateContext,
  eclipticToEquatorial: FramingProjection["eclipticToEquatorial"],
): readonly SkyfieldEquatorialPoint[] {
  if (target.kind === "star") {
    const star = context.findStar(target.hipparcosNumber);

    return star === undefined ? [] : [star];
  }

  if (target.kind === "constellation") {
    return (
      context.constellations.find(
        ({ name }) => normalizeSlug(name) === target.slug,
      )?.stars ?? []
    );
  }

  return listEclipticLongitudes(target).map((longitude) =>
    eclipticToEquatorial(longitude),
  );
}

/** The bodies a target is made of, none for the other kinds. */
function listTargetBodySlugs(
  target: SkyfieldTarget | undefined,
): readonly string[] {
  if (target?.kind === "body") {
    return [target.slug];
  }

  if (target?.kind === "eclipse") {
    return ["sun", "moon"];
  }

  return target?.kind === "aspect" ? target.bodySlugs : [];
}

/** A target's points and the plane they are on, or nothing unless all of it is there. */
function locateTarget(
  projection: Readonly<FramingProjection>,
  target: SkyfieldTarget,
  context: SkyfieldLocateContext,
): undefined | { plane: SkyfieldFrame; points: readonly SkyfieldBodyPoint[] } {
  if (target.kind === "sky") {
    return { plane: context.plane, points: [{ x: 0, y: 0 }] };
  }

  const slugs = listTargetBodySlugs(target);
  const sky: SkyPoint[] =
    slugs.length > 0
      ? slugs.flatMap((slug) => {
          const body = context.bodies.get(slug);

          return body === undefined ? [] : [body];
        })
      : listFixedPoints(target, context, projection.eclipticToEquatorial).map(
          ({ declinationDegrees, rightAscensionHours }): SkyPoint => [
            rightAscensionHours,
            declinationDegrees,
          ],
        );
  const points: SkyfieldBodyPoint[] = [];
  // Its first point in the middle, so no target lies across a map's side edges.
  const plane = sky[0]
    ? projection.centerPlaneFrame(context.plane, sky[0])
    : context.plane;

  for (const place of sky) {
    const point = projection.projectSkyPoint(plane, place);

    if (point !== undefined) {
      points.push(point);
    }
  }

  return points.length >= Math.max(1, slugs.length)
    ? { plane, points }
    : undefined;
}

/** How far points reach from a center, any way they lie but on an ellipse, which only turns sideways. */
function measureReach(
  points: readonly SkyfieldBodyPoint[],
  center: SkyfieldBodyPoint,
  family: SkyfieldProjectionFamily,
): Readonly<{ halfHeight: number; halfWidth: number }> {
  if (family === "ellipse") {
    return {
      halfHeight: Math.max(...points.map(({ y }) => Math.abs(y - center.y))),
      halfWidth: Math.max(...points.map(({ x }) => Math.abs(x - center.x))),
    };
  }

  const radius = Math.max(
    ...points.map(({ x, y }) => Math.hypot(x - center.x, y - center.y)),
  );

  return { halfHeight: radius, halfWidth: radius };
}

/** Halfway between the least and greatest of some coordinates. */
function middle(values: readonly number[]): number {
  return (Math.min(...values) + Math.max(...values)) / 2;
}

/** The zoom fitting a target's farthest point, or a map's edge or width; a set zoom goes no closer than that. */
function zoomFor(
  target: SkyfieldTarget,
  {
    center,
    plane,
    points,
    projection,
  }: Readonly<{
    center: SkyfieldBodyPoint;
    plane: SkyfieldFrame;
    points: readonly SkyfieldBodyPoint[];
    projection: Readonly<FramingProjection>;
  }>,
): number {
  const full = DEFAULT_OPTIONS.verticalFieldOfViewDegrees;
  const { height, width } = plane.viewport;
  const family = SKYFIELD_PROJECTION_FAMILIES[plane.projection];
  const fit =
    target.kind === "sky" ? SKYFIELD_WHOLE_SKY_FITS[plane.projection] : "none";
  const fixed = SKYFIELD_TARGET_FIELDS_OF_VIEW[target.kind];
  const { halfHeight, halfWidth } =
    fit === "none"
      ? measureReach(points, center, family)
      : projection.computeMapEdge(plane);
  const fitted = projection.clampNumber(
    fit === "width"
      ? width / (2 * halfWidth)
      : Math.min(width / halfWidth, height / halfHeight) / (2 * 1.2),
    full / WIDEST_FIELDS_OF_VIEW[plane.projection],
    full / SKYFIELD_FITTED_MINIMUM_FIELD_OF_VIEW,
  );

  return fixed === undefined || fit !== "none"
    ? fitted
    : Math.min(full / fixed, fitted);
}
