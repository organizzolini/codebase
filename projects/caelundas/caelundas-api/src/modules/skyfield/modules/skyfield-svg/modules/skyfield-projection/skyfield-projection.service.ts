import { Injectable } from "@nestjs/common";

import {
  DEGREES_PER_HOUR,
  OBLIQUITY_DEGREES,
  RADIANS_PER_DEGREE,
} from "../../../../skyfield.constants";

import type {
  ProjectedPoint,
  SkyGeometry,
  SkyPoint,
} from "../../../../skyfield.types";

/**
 * Projects points of the sky onto the plane the SVG is drawn on, and cuts
 * lines where they leave the ring the window crosses.
 */
@Injectable()
export class SkyfieldProjectionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The ecliptic's points from a longitude across a span, one per step.
   */
  public buildEclipticArc(
    startLongitudeDegrees: number,
    spanDegrees: number,
    stepDegrees: number,
  ): SkyPoint[] {
    const steps = Math.ceil(spanDegrees / stepDegrees);

    return Array.from({ length: steps + 1 }, (_, step) =>
      this.toEclipticPoint(
        startLongitudeDegrees + (spanDegrees * step) / steps,
        0,
      ),
    );
  }

  /**
   * The points across the ecliptic at one longitude, between two latitudes.
   */
  public buildEclipticMeridian(
    longitudeDegrees: number,
    [fromLatitude, toLatitude]: readonly [from: number, to: number],
    stepDegrees: number,
  ): SkyPoint[] {
    const span = toLatitude - fromLatitude;
    const steps = Math.ceil(Math.abs(span) / stepDegrees);

    return Array.from({ length: steps + 1 }, (_, step) =>
      this.toEclipticPoint(
        longitudeDegrees,
        fromLatitude + (span * step) / steps,
      ),
    );
  }

  /**
   * Draws one unbroken run of a line as a polyline.
   */
  public formatPolyline(run: readonly ProjectedPoint[]): string {
    const points = run
      .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
      .join(" ");

    return `<polyline points="${points}"/>`;
  }

  /**
   * Whether a point this far from the pole is on a ring the window crosses.
   */
  public isOnVisibleRing(geometry: SkyGeometry, radius: number): boolean {
    return radius >= geometry.innerRadius && radius <= geometry.outerRadius;
  }

  /**
   * Projects a point of the sky about the north celestial pole with a
   * stereographic projection. Facing north, right ascension increases
   * clockwise on screen.
   */
  public project(
    geometry: SkyGeometry,
    [rightAscensionHours, declinationDegrees]: SkyPoint,
  ): ProjectedPoint {
    const radius =
      geometry.scale * this.tangentOfHalfAngle(90 - declinationDegrees);
    const angle = rightAscensionHours * DEGREES_PER_HOUR * RADIANS_PER_DEGREE;

    return {
      radius,
      x: radius * Math.sin(angle),
      y: -radius * Math.cos(angle),
    };
  }

  /**
   * Splits a line's points into the runs that stay on the visible ring,
   * leaving out a run too short to draw.
   */
  public splitIntoRuns(
    geometry: SkyGeometry,
    points: readonly SkyPoint[],
  ): ProjectedPoint[][] {
    const runs: ProjectedPoint[][] = [[]];

    for (const point of points) {
      const projected = this.project(geometry, point);

      if (this.isOnVisibleRing(geometry, projected.radius)) {
        runs.at(-1)?.push(projected);
      } else {
        runs.push([]);
      }
    }

    return runs.filter((run) => run.length > 1);
  }

  /**
   * The tangent of half an angle given in degrees, as the projection needs.
   */
  public tangentOfHalfAngle(degrees: number): number {
    return Math.tan((degrees * RADIANS_PER_DEGREE) / 2);
  }

  /**
   * Converts ecliptic longitude and latitude to right ascension hours and declination degrees.
   */
  public toEclipticPoint(
    longitudeDegrees: number,
    latitudeDegrees: number,
  ): SkyPoint {
    const longitude = longitudeDegrees * RADIANS_PER_DEGREE;
    const latitude = latitudeDegrees * RADIANS_PER_DEGREE;
    const obliquity = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;
    const rightAscension = Math.atan2(
      Math.sin(longitude) * Math.cos(obliquity) -
        Math.tan(latitude) * Math.sin(obliquity),
      Math.cos(longitude),
    );
    const declination = Math.asin(
      Math.sin(latitude) * Math.cos(obliquity) +
        Math.cos(latitude) * Math.sin(obliquity) * Math.sin(longitude),
    );
    const hours = rightAscension / RADIANS_PER_DEGREE / DEGREES_PER_HOUR;

    return [((hours % 24) + 24) % 24, declination / RADIANS_PER_DEGREE];
  }
}
