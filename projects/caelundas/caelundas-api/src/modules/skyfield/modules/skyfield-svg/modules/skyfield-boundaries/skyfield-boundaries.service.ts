import { Injectable } from "@nestjs/common";

import {
  BOUNDARY_ATTRIBUTES,
  BOUNDARY_STEP_DEGREES,
  DEFAULT_OPTIONS,
  DEGREES_PER_HOUR,
} from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import type {
  BoundaryStyle,
  ConstellationBoundaryLine,
  SkyGeometry,
  SkyPoint,
} from "../../../../skyfield.types";

/**
 * Draws the IAU constellation borders, which run along right ascension and
 * declination, so each edge is stepped along those and bends with the projection.
 */
@Injectable()
export class SkyfieldBoundariesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldProjectionService: SkyfieldProjectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The points after the start of an edge: one every few degrees along the
   * shorter way round in right ascension, the last being the edge's end.
   */
  private stepEdge(
    from: SkyPoint,
    to: SkyPoint,
    stepDegrees: number,
  ): SkyPoint[] {
    const [fromHours, fromDegrees] = from;
    const deltaHours = ((((to[0] - fromHours) % 24) + 36) % 24) - 12;
    const deltaDegrees = to[1] - fromDegrees;
    const steps = Math.max(
      1,
      Math.ceil(
        Math.max(
          Math.abs(deltaHours * DEGREES_PER_HOUR),
          Math.abs(deltaDegrees),
        ) / stepDegrees,
      ),
    );

    return Array.from({ length: steps }, (_, index) => {
      const fraction = (index + 1) / steps;

      return [
        (((fromHours + deltaHours * fraction) % 24) + 24) % 24,
        fromDegrees + deltaDegrees * fraction,
      ];
    });
  }

  // 🌎 Public Methods

  /**
   * Draws the borders as one dashed layer, or nothing when none shows. The
   * color is read as hexadecimal, so nothing else can reach the markup.
   */
  public formatBoundaries(
    geometry: SkyGeometry,
    boundaries: readonly ConstellationBoundaryLine[],
    style: BoundaryStyle,
  ): string {
    const polylines = boundaries
      .flatMap((boundary) =>
        this.skyfieldProjectionService.splitIntoRuns(
          geometry,
          this.interpolatePolyline(boundary.points),
        ),
      )
      .map((run) => this.skyfieldProjectionService.formatPolyline(run))
      .join("");

    if (polylines === "") {
      return "";
    }

    const color = this.skyfieldColorsService.readColor(
      style.boundaryColor,
      DEFAULT_OPTIONS.boundaryColor,
    );

    return `<g data-layer="boundaries" stroke="${color}" stroke-opacity="${String(style.boundaryOpacity)}" stroke-width="${String(style.boundaryWidth)}" ${BOUNDARY_ATTRIBUTES}>${polylines}</g>`;
  }

  /**
   * The vertices with every edge stepped along right ascension and
   * declination, so a polar or wrapping border curves instead of cutting across.
   */
  public interpolatePolyline(
    points: readonly SkyPoint[],
    stepDegrees = BOUNDARY_STEP_DEGREES,
  ): SkyPoint[] {
    const [first] = points;

    if (first === undefined) {
      return [];
    }

    return points
      .slice(1)
      .reduce<SkyPoint[]>(
        (stepped, point, index) => [
          ...stepped,
          ...this.stepEdge(points[index] ?? first, point, stepDegrees),
        ],
        [first],
      );
  }
}
