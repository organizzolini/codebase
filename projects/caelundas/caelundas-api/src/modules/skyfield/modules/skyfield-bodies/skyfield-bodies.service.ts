import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { calc_ut, constants, nod_aps_ut, set_ephe_path } from "sweph";

import {
  DEGREES_PER_HOUR,
  MILLISECONDS_PER_DAY,
  OBLIQUITY_DEGREES,
  RADIANS_PER_DEGREE,
  UNIX_EPOCH_JULIAN_DAY,
  ZODIAC_SIGNS,
} from "../../skyfield.constants";

import { SKYFIELD_BODIES } from "./skyfield-bodies.constants";

import type {
  SkyfieldBodyDefinition,
  SkyfieldBodyPlacement,
} from "../../skyfield.types";

/**
 * Computes geocentric equatorial and tropical ecliptic positions for all twenty celestial bodies via Swiss Ephemeris.
 */
@Injectable()
export class SkyfieldBodiesService {
  // 🏗 Dependency Injection

  constructor() {
    this.ephemerisFlags = this.initializeEphemeris();
  }

  // 🔐 Private Fields

  private readonly ephemerisFlags: number;

  private readonly swephBodyBySlug: Readonly<Record<string, number>> = {
    ceres: constants.SE_CERES,
    chiron: constants.SE_CHIRON,
    juno: constants.SE_JUNO,
    jupiter: constants.SE_JUPITER,
    lilith: constants.SE_MEAN_APOG,
    mars: constants.SE_MARS,
    mercury: constants.SE_MERCURY,
    moon: constants.SE_MOON,
    neptune: constants.SE_NEPTUNE,
    north_lunar_node: constants.SE_TRUE_NODE,
    pallas: constants.SE_PALLAS,
    pluto: constants.SE_PLUTO,
    saturn: constants.SE_SATURN,
    sun: constants.SE_SUN,
    uranus: constants.SE_URANUS,
    venus: constants.SE_VENUS,
    vesta: constants.SE_VESTA,
  };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Computes equatorial and ecliptic coordinates for a single body at Julian day `jd`. */
  private computeCoordinates(
    jd: number,
    slug: string,
  ):
    | undefined
    | {
        declinationDegrees: number;
        eclipticLongitudeDegrees: number;
        rightAscensionHours: number;
      } {
    if (slug === "south_lunar_node") {
      return this.computeOpposite(jd, "north_lunar_node");
    }

    if (slug === "lunar_apogee" || slug === "lunar_perigee") {
      return this.computeLunarApsis(jd, slug);
    }

    const bodyId = this.swephBodyBySlug[slug];

    if (bodyId === undefined) {
      return undefined;
    }

    const ecliptic = calc_ut(jd, bodyId, this.ephemerisFlags);
    const equatorial = calc_ut(
      jd,
      bodyId,
      this.ephemerisFlags | constants.SEFLG_EQUATORIAL,
    );

    if (ecliptic.flag < 0 || equatorial.flag < 0) {
      return undefined;
    }

    return {
      declinationDegrees: equatorial.data[1],
      eclipticLongitudeDegrees: this.normalizeDegrees(ecliptic.data[0]),
      rightAscensionHours:
        this.normalizeDegrees(equatorial.data[0]) / DEGREES_PER_HOUR,
    };
  }

  /** Computes lunar apogee or perigee from osculating Moon orbital elements. */
  private computeLunarApsis(
    jd: number,
    slug: "lunar_apogee" | "lunar_perigee",
  ):
    | undefined
    | {
        declinationDegrees: number;
        eclipticLongitudeDegrees: number;
        rightAscensionHours: number;
      } {
    const result = nod_aps_ut(
      jd,
      constants.SE_MOON,
      this.ephemerisFlags,
      constants.SE_NODBIT_OSCU,
    );

    if (result.flag < 0) {
      return undefined;
    }

    const point =
      slug === "lunar_apogee" ? result.data.aphelion : result.data.perihelion;
    const longitude = this.normalizeDegrees(point[0]);
    const equatorial = this.eclipticToEquatorial(longitude, point[1]);

    return {
      ...equatorial,
      eclipticLongitudeDegrees: longitude,
    };
  }

  /** Computes coordinates antipodal to another body (used for the South Lunar Node). */
  private computeOpposite(
    jd: number,
    baseSlug: string,
  ):
    | undefined
    | {
        declinationDegrees: number;
        eclipticLongitudeDegrees: number;
        rightAscensionHours: number;
      } {
    const base = this.computeCoordinates(jd, baseSlug);

    if (base === undefined) {
      return undefined;
    }

    return {
      declinationDegrees: -base.declinationDegrees,
      eclipticLongitudeDegrees: this.normalizeDegrees(
        base.eclipticLongitudeDegrees + 180,
      ),
      rightAscensionHours: (base.rightAscensionHours + 12) % 24,
    };
  }

  /** Converts ecliptic longitude and latitude (degrees) into equatorial RA hours and Dec degrees. */
  private eclipticToEquatorial(
    longitudeDegrees: number,
    latitudeDegrees: number,
  ): { declinationDegrees: number; rightAscensionHours: number } {
    const lon = longitudeDegrees * RADIANS_PER_DEGREE;
    const lat = latitudeDegrees * RADIANS_PER_DEGREE;
    const obl = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;
    const sinDec =
      Math.sin(lat) * Math.cos(obl) +
      Math.cos(lat) * Math.sin(obl) * Math.sin(lon);
    const y = Math.sin(lon) * Math.cos(obl) - Math.tan(lat) * Math.sin(obl);
    const x = Math.cos(lon);
    const raDegrees = this.normalizeDegrees(
      Math.atan2(y, x) / RADIANS_PER_DEGREE,
    );

    return {
      declinationDegrees:
        Math.asin(Math.max(-1, Math.min(1, sinDec))) / RADIANS_PER_DEGREE,
      rightAscensionHours: raDegrees / DEGREES_PER_HOUR,
    };
  }

  /** Configures Swiss Ephemeris path when `.se1` files exist, falling back to Moshier built-in. */
  private initializeEphemeris(): number {
    const candidates = [
      process.env["CAELUNDAS_EPHEMERIS_PATH"],
      path.resolve(process.cwd(), "data/ephemeris"),
      path.resolve(process.cwd(), "../caelundas-cli/data/ephemeris"),
      path.resolve(
        process.cwd(),
        "projects/caelundas/caelundas-cli/data/ephemeris",
      ),
    ].filter((entry): entry is string => entry !== undefined);

    for (const directory of candidates) {
      if (fs.existsSync(path.join(directory, "seas_18.se1"))) {
        set_ephe_path(directory);

        return constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
      }
    }

    return constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
  }

  /** Wraps an angle in degrees into `[0, 360)`. */
  private normalizeDegrees(degrees: number): number {
    return ((degrees % 360) + 360) % 360;
  }

  /** Converts a `Date` to Universal Time Julian Day for Swiss Ephemeris. */
  private toJulianDay(time: Date): number {
    return time.getTime() / MILLISECONDS_PER_DAY + UNIX_EPOCH_JULIAN_DAY;
  }

  /** Builds a `SkyfieldBodyPlacement` for one body definition when coordinates succeed. */
  private toPlacement(
    jd: number,
    definition: Readonly<SkyfieldBodyDefinition>,
  ): SkyfieldBodyPlacement | undefined {
    const coordinates = this.computeCoordinates(jd, definition.slug);

    if (coordinates === undefined) {
      return undefined;
    }

    const signIndex =
      Math.floor(coordinates.eclipticLongitudeDegrees / 30) % 12;
    const sign = ZODIAC_SIGNS[signIndex] ?? ZODIAC_SIGNS[0];

    return {
      color: definition.color,
      declinationDegrees: coordinates.declinationDegrees,
      eclipticLongitudeDegrees: coordinates.eclipticLongitudeDegrees,
      glyph: definition.glyph,
      name: definition.name,
      radius: definition.radius,
      rightAscensionHours: coordinates.rightAscensionHours,
      signDegrees: coordinates.eclipticLongitudeDegrees % 30,
      signName: sign?.name ?? "Aries",
      slug: definition.slug,
    };
  }

  // 🌎 Public Methods

  /**
   * Computes geocentric sky positions for the requested body slugs (`all` for all twenty bodies) at `time`.
   */
  public compute(
    time: Date,
    requested: readonly string[],
  ): SkyfieldBodyPlacement[] {
    if (requested.length === 0) {
      return [];
    }

    const wanted = new Set(requested);
    const definitions = wanted.has("all")
      ? SKYFIELD_BODIES
      : SKYFIELD_BODIES.filter((definition) => wanted.has(definition.slug));
    const jd = this.toJulianDay(time);
    const placements: SkyfieldBodyPlacement[] = [];

    for (const definition of definitions) {
      const placement = this.toPlacement(jd, definition);

      if (placement !== undefined) {
        placements.push(placement);
      }
    }

    return placements;
  }
}
