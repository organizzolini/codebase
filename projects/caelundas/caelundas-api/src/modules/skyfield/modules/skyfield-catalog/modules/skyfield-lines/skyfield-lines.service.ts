import { Injectable } from "@nestjs/common";

import {
  DEGREES_PER_HOUR,
  RADIANS_PER_DEGREE,
  SKY_BOUNDARY_STEP_DEGREES,
  SKY_STEP_DEGREES,
} from "../../../../skyfield.constants";

import type { SkyPoint, SkyVector } from "../../../../skyfield.types";

/**
 * Traces the constellation figures and borders as points across the sky,
 * close enough together to bend with any projection, and rounds every point
 * traced.
 */
@Injectable()
export class SkyfieldLinesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Chords needed to keep points within a step; equal chord steps spread furthest mid-arc.
   */
  private countSteps(from: SkyVector, to: SkyVector): number {
    const cosine = from[0] * to[0] + from[1] * to[1] + from[2] * to[2];
    const halfAngle = Math.acos(Math.max(-1, Math.min(1, cosine))) / 2;

    return Math.max(
      1,
      Math.ceil(
        (2 * Math.tan(halfAngle)) / (SKY_STEP_DEGREES * RADIANS_PER_DEGREE),
      ),
    );
  }

  /**
   * The points after the start of a border's edge, the shorter way round in
   * right ascension, the last being the edge's end.
   */
  private stepEdge(from: SkyPoint, to: SkyPoint): SkyPoint[] {
    const [fromHours, fromDegrees] = from;
    const deltaHours = ((((to[0] - fromHours) % 24) + 36) % 24) - 12;
    const deltaDegrees = to[1] - fromDegrees;
    const longest = Math.max(
      Math.abs(deltaHours * DEGREES_PER_HOUR),
      Math.abs(deltaDegrees),
    );
    const steps = Math.max(1, Math.ceil(longest / SKY_BOUNDARY_STEP_DEGREES));

    return Array.from({ length: steps }, (_, index) => {
      const fraction = (index + 1) / steps;

      return this.roundSkyPoint([
        (fromHours + deltaHours * fraction + 24) % 24,
        fromDegrees + deltaDegrees * fraction,
      ]);
    });
  }

  /**
   * The point of the sky a vector of any length points at.
   */
  private toSkyPoint([x, y, z]: SkyVector): SkyPoint {
    const hours = Math.atan2(y, x) / RADIANS_PER_DEGREE / DEGREES_PER_HOUR + 24;

    return this.roundSkyPoint([
      hours % 24,
      Math.atan2(z, Math.hypot(x, y)) / RADIANS_PER_DEGREE,
    ]);
  }

  /**
   * A point of the sky as a unit vector.
   */
  private toVector([
    rightAscensionHours,
    declinationDegrees,
  ]: SkyPoint): SkyVector {
    const longitude =
      rightAscensionHours * DEGREES_PER_HOUR * RADIANS_PER_DEGREE;
    const latitude = declinationDegrees * RADIANS_PER_DEGREE;

    return [
      Math.cos(latitude) * Math.cos(longitude),
      Math.cos(latitude) * Math.sin(longitude),
      Math.sin(latitude),
    ];
  }

  // 🌎 Public Methods

  /** Rounds a sampled point, so the payload stays small. */
  public roundSkyPoint([hours, degrees]: SkyPoint): SkyPoint {
    // Adding zero turns a rounded -0 into 0.
    return [
      (Math.round(hours * 100_000) / 100_000 + 0) % 24,
      Math.round(degrees * 10_000) / 10_000 + 0,
    ];
  }

  /**
   * A border through its vertices. Borders run along right ascension and
   * declination, so each edge is stepped along those.
   */
  public traceBorder(vertices: readonly SkyPoint[]): SkyPoint[] {
    return vertices.flatMap((vertex, index) => {
      const previous = vertices[index - 1];

      return previous === undefined
        ? [this.roundSkyPoint(vertex)]
        : this.stepEdge(previous, vertex);
    });
  }

  /**
   * The great circle from one star to another, both included.
   */
  public traceSegment(from: SkyPoint, to: SkyPoint): SkyPoint[] {
    const start = this.toVector(from);
    const end = this.toVector(to);
    const steps = this.countSteps(start, end);

    return Array.from({ length: steps + 1 }, (_, step) => {
      const fraction = step / steps;

      return this.toSkyPoint([
        start[0] + (end[0] - start[0]) * fraction,
        start[1] + (end[1] - start[1]) * fraction,
        start[2] + (end[2] - start[2]) * fraction,
      ]);
    });
  }
}
