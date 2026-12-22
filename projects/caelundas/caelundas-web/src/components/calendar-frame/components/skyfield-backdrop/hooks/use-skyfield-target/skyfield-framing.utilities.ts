import {
  clampNumber,
  eclipticToEquatorial,
  normalizeSlug,
} from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  ZODIAC_SIGNS,
} from "../use-skyfield/skyfield.constants";

import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_FITTED_FIELD_OF_VIEW,
  SKYFIELD_TARGET_FIELDS_OF_VIEW,
} from "./use-skyfield-target.constants";

import type { SkyfieldBodyPoint } from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
} from "../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldLocateContext,
  SkyfieldTarget,
} from "./use-skyfield-target.types";

// 🌎 Public Functions

/** The camera pose centering a target, or nothing when it is not on the sky. */
export function frameSkyfieldTarget(
  target: SkyfieldTarget,
  context: SkyfieldFramingContext,
): SkyfieldCameraPose | undefined {
  const points = locateSkyfieldTarget(target, context);

  if (points === undefined) {
    return undefined;
  }

  const center = {
    x: middle(points.map((point) => point.x)),
    y: middle(points.map((point) => point.y)),
  };
  const { declinationDegrees, rightAscensionHours } = unprojectSkyfieldPoint(
    center,
    context.referenceScale,
  );
  const longitude =
    DEFAULT_OBSERVER.longitudeDegrees +
    rightAscensionHours * 15 -
    180 -
    context.siderealDegrees;

  return {
    altitudeDegrees: clampNumber(
      declinationDegrees,
      MINIMUM_ALTITUDE_OFFSET_DEGREES + CENTER_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES + CENTER_ALTITUDE_OFFSET_DEGREES,
    ),
    // Wrapped but not rounded: a view that follows would step visibly.
    longitudeDegrees: ((((longitude + 180) % 360) + 360) % 360) - 180,
    zoom: zoomFor(target, { center, context, points }),
  };
}

/** The bodies a target is made of, none for the other kinds. */
export function listTargetBodySlugs(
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

/** A target's points on the sky's plane, or nothing unless all of it is there. */
export function locateSkyfieldTarget(
  target: SkyfieldTarget,
  context: SkyfieldLocateContext,
): readonly SkyfieldBodyPoint[] | undefined {
  if (target.kind === "sky") {
    return [{ x: 0, y: 0 }];
  }

  const slugs = listTargetBodySlugs(target);

  if (slugs.length > 0) {
    const points = slugs.flatMap((slug) => context.bodies.get(slug) ?? []);

    return points.length === slugs.length ? points : undefined;
  }

  const points = listFixedPoints(target, context).map((point) =>
    projectSkyfieldPoint(point, context.referenceScale),
  );

  return points.length > 0 ? points : undefined;
}

/** Projects a point of the sky onto the plane the SVG is drawn on. */
export function projectSkyfieldPoint(
  point: SkyfieldEquatorialPoint,
  referenceScale: number,
): SkyfieldBodyPoint {
  const radius =
    referenceScale *
    Math.tan(((90 - point.declinationDegrees) * Math.PI) / 360);
  const angle = (point.rightAscensionHours * Math.PI) / 12;

  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}

/** The point of the sky drawn at a place on the plane. */
export function unprojectSkyfieldPoint(
  point: SkyfieldBodyPoint,
  referenceScale: number,
): SkyfieldEquatorialPoint {
  const radius = Math.hypot(point.x, point.y);
  const hours = (Math.atan2(point.x, -point.y) * 12) / Math.PI;

  return {
    declinationDegrees:
      90 - (Math.atan(radius / referenceScale) * 360) / Math.PI,
    rightAscensionHours: (hours + 24) % 24,
  };
}

// 🔏 Private Functions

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

/** Halfway between the least and greatest of some coordinates. */
function middle(values: readonly number[]): number {
  return (Math.min(...values) + Math.max(...values)) / 2;
}

/** The target's set zoom, or the one fitting its farthest point with a margin. */
function zoomFor(
  target: SkyfieldTarget,
  {
    center,
    context,
    points,
  }: Readonly<{
    center: SkyfieldBodyPoint;
    context: SkyfieldFramingContext;
    points: readonly SkyfieldBodyPoint[];
  }>,
): number {
  const full = DEFAULT_OPTIONS.verticalFieldOfViewDegrees;
  const fixed = SKYFIELD_TARGET_FIELDS_OF_VIEW[target.kind];

  if (fixed !== undefined) {
    return full / fixed;
  }

  const radius = Math.max(
    ...points.map((point) =>
      Math.hypot(point.x - center.x, point.y - center.y),
    ),
  );
  const { height, width } = context.viewport;

  return clampNumber(
    Math.min(width, height) / 2 / (1.2 * radius),
    full / SKYFIELD_FITTED_FIELD_OF_VIEW.maximum,
    full / SKYFIELD_FITTED_FIELD_OF_VIEW.minimum,
  );
}
