import { Injectable } from "@nestjs/common";

import {
  DEGREES_PER_HOUR,
  OBLIQUITY_DEGREES,
  RADIANS_PER_DEGREE,
  SKY_STEP_DEGREES,
  ZODIAC_SIGNS,
} from "../../../../skyfield.constants";
import { SkyfieldLinesService } from "../../../skyfield-catalog/modules/skyfield-lines/skyfield-lines.service";

import {
  DIVISION_HALF_LATITUDE_DEGREES,
  SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES,
  SIGN_GLYPH_LATITUDE_DEGREES,
  SUBDIVISION_HALF_LATITUDE_DEGREES,
} from "./skyfield-ecliptic.constants";

import type { SkyPoint } from "../../../../skyfield.types";
import type { SkyfieldSkyEntity } from "../../skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Traces the ecliptic, the zodiac signs along it, and lines across it.
 */
@Injectable()
export class SkyfieldEclipticService {
  // 🏗 Dependency Injection

  constructor(private readonly skyfieldLinesService: SkyfieldLinesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The points across the ecliptic at one longitude, between two latitudes.
   */
  private buildMeridian(
    longitudeDegrees: number,
    [fromLatitude, toLatitude]: readonly [from: number, to: number],
  ): SkyPoint[] {
    const span = toLatitude - fromLatitude;
    const steps = Math.ceil(Math.abs(span) / SKY_STEP_DEGREES);

    return Array.from({ length: steps + 1 }, (_, step) =>
      this.toPoint(longitudeDegrees, fromLatitude + (span * step) / steps),
    );
  }

  /** The decan and half-sign ticks asked for. */
  private buildSubdivisions(
    signs: ReadonlySet<string>,
  ): GraphQLData<SkyfieldSkyEntity>["signSubdivisions"] {
    return Array.from({ length: 72 }, (_, index) => index * 5)
      .filter(
        (longitude) =>
          (signs.has("decans") && longitude % 10 === 0 && longitude % 30 > 0) ||
          (signs.has("halves") && longitude % 30 === 15),
      )
      .map((longitude) =>
        this.buildTick(longitude, SUBDIVISION_HALF_LATITUDE_DEGREES),
      );
  }

  // 🌎 Public Methods

  /**
   * The ecliptic, and the boundaries, glyph places and ticks of the signs asked for.
   */
  public build(
    signs: ReadonlySet<string>,
    pie: boolean,
  ): Pick<
    GraphQLData<SkyfieldSkyEntity>,
    "ecliptic" | "signBoundaries" | "signLabels" | "signSubdivisions"
  > {
    const selected = ZODIAC_SIGNS.filter(
      ({ slug }) => signs.has("all") || signs.has(slug),
    );
    const boundaries = new Set(
      selected.flatMap(({ startLongitude }) => [
        startLongitude,
        (startLongitude + 30) % 360,
      ]),
    );

    return {
      ecliptic: this.buildArc(0, 360),
      signBoundaries: Array.from(boundaries, (longitude) =>
        this.buildDivision(longitude, pie),
      ),
      signLabels: selected.flatMap(({ slug, startLongitude }) =>
        [
          startLongitude + SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES,
          startLongitude + 30 - SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES,
        ].map((longitude) => ({
          point: this.toPoint(longitude, SIGN_GLYPH_LATITUDE_DEGREES),
          sign: slug,
        })),
      ),
      signSubdivisions: this.buildSubdivisions(signs),
    };
  }

  /**
   * The ecliptic's points from a longitude across a span, both ends included.
   */
  public buildArc(
    startLongitudeDegrees: number,
    spanDegrees: number,
  ): SkyPoint[] {
    const steps = Math.ceil(spanDegrees / SKY_STEP_DEGREES);

    return Array.from({ length: steps + 1 }, (_, step) =>
      this.toPoint(startLongitudeDegrees + (spanDegrees * step) / steps, 0),
    );
  }

  /**
   * A division between signs or seasons: a tick, or a pie cut across the whole sky.
   */
  public buildDivision(longitudeDegrees: number, pie: boolean): SkyPoint[] {
    return pie
      ? this.buildMeridian(longitudeDegrees, [90, -85])
      : this.buildTick(longitudeDegrees, DIVISION_HALF_LATITUDE_DEGREES);
  }

  /**
   * A tick reaching the same latitude either side of the ecliptic.
   */
  public buildTick(
    longitudeDegrees: number,
    halfLatitudeDegrees: number,
  ): SkyPoint[] {
    return this.buildMeridian(longitudeDegrees, [
      -halfLatitudeDegrees,
      halfLatitudeDegrees,
    ]);
  }

  /**
   * Converts ecliptic longitude and latitude to right ascension hours and declination degrees.
   */
  public toPoint(longitudeDegrees: number, latitudeDegrees: number): SkyPoint {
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

    return this.skyfieldLinesService.roundSkyPoint([
      (hours + 24) % 24,
      declination / RADIANS_PER_DEGREE,
    ]);
  }
}
