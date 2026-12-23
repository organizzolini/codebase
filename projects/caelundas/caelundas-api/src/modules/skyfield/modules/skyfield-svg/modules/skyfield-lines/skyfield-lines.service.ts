import { Injectable } from "@nestjs/common";

import {
  CONSTELLATION_LINE_ATTRIBUTES,
  CONSTELLATION_SEGMENT_STEPS,
  DEFAULT_OPTIONS,
  DEGREES_PER_HOUR,
  RADIANS_PER_DEGREE,
} from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import type {
  ConstellationSegment,
  LineStyle,
  SkyGeometry,
  SkyPoint,
  SkyVector,
} from "../../../../skyfield.types";

/**
 * Draws the constellation figures as lines along the sky's great circles.
 */
@Injectable()
export class SkyfieldLinesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldProjectionService: SkyfieldProjectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Chords needed to keep points within a step; equal chord steps spread furthest mid-arc.
   */
  private countSteps(
    from: SkyVector,
    to: SkyVector,
    stepDegrees: number,
  ): number {
    const cosine = from[0] * to[0] + from[1] * to[1] + from[2] * to[2];
    const halfAngle = Math.acos(Math.max(-1, Math.min(1, cosine))) / 2;

    return Math.max(
      1,
      Math.ceil((2 * Math.tan(halfAngle)) / (stepDegrees * RADIANS_PER_DEGREE)),
    );
  }

  /**
   * The stroke's color, opacity and width. The color is read as hexadecimal
   * and written as `#rrggbb`, so nothing else can reach the markup.
   */
  private formatStroke(style: LineStyle): string {
    const color = this.skyfieldColorsService.readColor(
      style.lineColor,
      DEFAULT_OPTIONS.lineColor,
    );

    return `stroke="${color}" stroke-opacity="${String(style.lineOpacity)}" stroke-width="${String(style.lineWidth)}"`;
  }

  /**
   * The direction of a point of the sky as a vector, any length.
   */
  private toSkyPoint([x, y, z]: SkyVector): SkyPoint {
    const hours = Math.atan2(y, x) / RADIANS_PER_DEGREE / DEGREES_PER_HOUR + 24;

    return [hours % 24, Math.atan2(z, Math.hypot(x, y)) / RADIANS_PER_DEGREE];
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

  /**
   * Draws constellation figures as polylines, grouped per constellation when interactive.
   */
  public formatConstellationLines(
    geometry: SkyGeometry,
    segments: readonly ConstellationSegment[],
    style: LineStyle & { interactive?: boolean },
  ): { markup: string; segmentsDrawn: number } {
    const interactive = style.interactive ?? false;
    const entries = segments
      .map((segment) => ({
        runs: this.skyfieldProjectionService.splitIntoRuns(
          geometry,
          this.interpolate(segment),
        ),
        segment,
      }))
      .filter((entry) => entry.runs.length > 0);

    if (entries.length === 0) {
      return { markup: "", segmentsDrawn: 0 };
    }

    if (!interactive) {
      return {
        markup: `<g ${this.formatStroke(style)} ${CONSTELLATION_LINE_ATTRIBUTES}>${entries
          .flatMap((entry) => entry.runs)
          .map((run) => this.skyfieldProjectionService.formatPolyline(run))
          .join("")}</g>`,
        segmentsDrawn: entries.length,
      };
    }

    const grouped = new Map<string, string[]>();

    for (const entry of entries) {
      const key = entry.segment.designation ?? entry.segment.name;
      const list = grouped.get(key) ?? [];

      for (const run of entry.runs) {
        list.push(this.skyfieldProjectionService.formatPolyline(run));
      }

      grouped.set(key, list);
    }

    const groups = [...grouped.entries()]
      .map(([key, polylines]) => {
        const joined = polylines.join("");

        return (
          `<g data-constellation="${key}">${joined}</g>` +
          `<g data-constellation-hit="${key}" stroke="transparent" stroke-width="18" ` +
          `stroke-opacity="1" style="pointer-events:stroke">${joined}</g>`
        );
      })
      .join("");

    return {
      markup: `<g ${this.formatStroke(style)} ${CONSTELLATION_LINE_ATTRIBUTES}>${groups}</g>`,
      segmentsDrawn: entries.length,
    };
  }

  /**
   * The points along a segment's great circle, both stars included, bending with the projection.
   */
  public interpolate(
    segment: ConstellationSegment,
    stepDegrees?: number,
  ): SkyPoint[] {
    const from = this.toVector(segment.from);
    const to = this.toVector(segment.to);
    const steps =
      stepDegrees === undefined
        ? CONSTELLATION_SEGMENT_STEPS
        : this.countSteps(from, to, stepDegrees);

    return Array.from({ length: steps + 1 }, (_, step) => {
      const fraction = step / steps;

      return this.toSkyPoint([
        from[0] + (to[0] - from[0]) * fraction,
        from[1] + (to[1] - from[1]) * fraction,
        from[2] + (to[2] - from[2]) * fraction,
      ]);
    });
  }
}
