import { useMemo } from "react";

import { useSkyfieldProjection } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { normalizeSlug } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  ZODIAC_SIGNS,
} from "../../../use-skyfield/skyfield.constants";
import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_FITTED_FIELD_OF_VIEW,
  SKYFIELD_TARGET_FIELDS_OF_VIEW,
} from "../../use-skyfield-target.constants";

import type { SkyPoint } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldBodyPoint,
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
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
  const { projectSkyPoint, unprojectScreenPoint } = useSkyfieldProjection();

  // 🏗 Setup
  // Inline closures: a factory call here would pass the call depth limit.
  const framing = useMemo(() => {
    const projection = {
      clampNumber,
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
        locateTarget(projection, target, context),
    };
  }, [
    clampNumber,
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
  const points = locateTarget(projection, target, context);

  if (points === undefined) {
    return undefined;
  }

  const center = {
    x: middle(points.map((point) => point.x)),
    y: middle(points.map((point) => point.y)),
  };
  const middlePoint = projection.unprojectScreenPoint(context.plane, center);

  if (middlePoint === undefined) {
    return undefined;
  }

  const [rightAscensionHours, declinationDegrees] = middlePoint;
  const longitude =
    DEFAULT_OBSERVER.longitudeDegrees +
    rightAscensionHours * 15 -
    180 -
    context.siderealDegrees;

  return {
    // Counted from the horizon up to the pole in the middle of the map.
    altitudeDegrees: projection.clampNumber(
      context.plane.pole === "north" ? declinationDegrees : -declinationDegrees,
      MINIMUM_ALTITUDE_OFFSET_DEGREES + CENTER_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES + CENTER_ALTITUDE_OFFSET_DEGREES,
    ),
    // Wrapped but not rounded: a view that follows would step visibly.
    longitudeDegrees: ((((longitude + 180) % 360) + 360) % 360) - 180,
    zoom: zoomFor(target, {
      center,
      clampNumber: projection.clampNumber,
      context,
      points,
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

/** A target's points on the sky's plane, or nothing unless all of it is there. */
function locateTarget(
  projection: Readonly<FramingProjection>,
  target: SkyfieldTarget,
  context: SkyfieldLocateContext,
): readonly SkyfieldBodyPoint[] | undefined {
  if (target.kind === "sky") {
    return [{ x: 0, y: 0 }];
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

  for (const place of sky) {
    const point = projection.projectSkyPoint(context.plane, place);

    if (point !== undefined) {
      points.push(point);
    }
  }

  const complete = slugs.length === 0 || points.length === slugs.length;

  return complete && points.length > 0 ? points : undefined;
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
    clampNumber,
    context,
    points,
  }: Readonly<{
    center: SkyfieldBodyPoint;
    clampNumber: FramingProjection["clampNumber"];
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
