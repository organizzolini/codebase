import { Injectable } from "@nestjs/common";
import { calc, constants, nod_aps_ut, set_topo } from "sweph";

import {
  OBSERVER_ELEVATION_METERS,
  orbitalPointSourceByCalculatedPoint,
  OSCULATING_ORBITAL_ELEMENTS_FLAG,
  SWISS_EPHEMERIS_FLAGS,
  swissEphemerisConstantByCalculatedPoint,
  TOPOCENTRIC_EPHEMERIS_FLAGS,
} from "../../ephemeris.constants";
import { EphemerisConstantsService } from "../ephemeris-constants/ephemeris-constants.service";
import { EphemerisTimeService } from "../ephemeris-time/ephemeris-time.service";
import {
  DAYS_PER_CENTURY,
  RADIANS_PER_ARCSECOND,
  RADIANS_PER_DEGREE,
} from "../math/math.constants";
import { MathService } from "../math/math.service";

import {
  deepSkyPositionByPoint,
  JULIAN_DAY_J2000,
  OBLIQUITY_J2000_DEGREES,
} from "./ephemeris-coordinate.constants";

import type {
  Body,
  CalculatedPoint,
  CoordinateEphemeris,
  DeepSkyPoint,
  DistanceEphemeris,
  OrbitalPointElements,
  OrbitalPointSource,
} from "../../ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Body and calculated point coordinate computation for equatorial and ecliptic coordinates.
 */
@Injectable()
export class EphemerisCoordinateService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly time: EphemerisTimeService,
    private readonly mathService: MathService,
  ) {}

  // 🔐 Private Fields

  /**
   * The last planet's `nod_aps_ut` answers by method and minute, shared by the
   * points of one orbit: its four non-focal points read one call a minute.
   */
  private orbitCache = {
    answers: new Map<string, OrbitalPointElements>(),
    planet: -1,
  };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
   */
  private computeBodyCoordinates(
    body: Exclude<Body, CalculatedPoint>,
    julianDayEphemerisTime: number,
    flags: number = SWISS_EPHEMERIS_FLAGS,
  ): {
    distance: number;
    distanceSpeed: number;
    latitude: number;
    longitude: number;
  } {
    const swissEphemerisConstant =
      this.ephemerisConstantsService.getSwissEphemerisConstantForBody(body);
    const result = calc(julianDayEphemerisTime, swissEphemerisConstant, flags);
    this.ephemerisConstantsService.assertSwissEphemerisResult(result, {
      body,
      tool: "calc",
    });
    return {
      distance: result.data[2],
      distanceSpeed: result.data[5],
      latitude: result.data[1],
      longitude: result.data[0],
    };
  }

  /**
   * Computes a calculated point coordinate (a node, apsis, focus, or fixed point).
   * Dispatches to the appropriate computation based on point.
   */
  private computeCalculatedPointCoordinate(
    point: CalculatedPoint,
    julianDayEphemerisTime: number,
    julianDayUniversalTime: number,
  ): { latitude: number; longitude: number } {
    if (point === "lunar perigee") {
      return this.computeLunarPerigeeCoordinate(julianDayUniversalTime);
    }
    if (this.isDeepSkyPoint(point)) {
      return this.computeDeepSkyCoordinate(point, julianDayEphemerisTime);
    }
    const source = orbitalPointSourceByCalculatedPoint[point];
    if (source !== undefined) {
      return this.computeOrbitalPointCoordinate(
        point,
        source,
        julianDayUniversalTime,
      );
    }
    return this.computeRegularCalculatedPointCoordinate(
      point,
      julianDayEphemerisTime,
    );
  }

  /**
   * A deep-sky point's ecliptic position of date: its J2000 equatorial position
   * turned into ecliptic coordinates, then precessed (Meeus, chapter 21).
   */
  private computeDeepSkyCoordinate(
    point: DeepSkyPoint,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    const { declination, rightAscension } = deepSkyPositionByPoint[point];
    const rightAscensionRadians = rightAscension * RADIANS_PER_DEGREE;
    const declinationRadians = declination * RADIANS_PER_DEGREE;
    const obliquity = OBLIQUITY_J2000_DEGREES * RADIANS_PER_DEGREE;
    const longitude0 = Math.atan2(
      Math.sin(rightAscensionRadians) * Math.cos(obliquity) +
        Math.tan(declinationRadians) * Math.sin(obliquity),
      Math.cos(rightAscensionRadians),
    );
    const latitude0 = Math.asin(
      Math.sin(declinationRadians) * Math.cos(obliquity) -
        Math.cos(declinationRadians) *
          Math.sin(obliquity) *
          Math.sin(rightAscensionRadians),
    );
    const t = (julianDayEphemerisTime - JULIAN_DAY_J2000) / DAYS_PER_CENTURY;
    const eta =
      (47.0029 * t - 0.033_02 * t ** 2 + 0.000_06 * t ** 3) *
      RADIANS_PER_ARCSECOND;
    const pi =
      174.876_384 * RADIANS_PER_DEGREE +
      (-869.8089 * t + 0.035_36 * t ** 2) * RADIANS_PER_ARCSECOND;
    const precession =
      (5029.0966 * t + 1.111_13 * t ** 2 - 0.000_006 * t ** 3) *
      RADIANS_PER_ARCSECOND;
    const a =
      Math.cos(eta) * Math.cos(latitude0) * Math.sin(pi - longitude0) -
      Math.sin(eta) * Math.sin(latitude0);
    const b = Math.cos(latitude0) * Math.cos(pi - longitude0);
    const c =
      Math.cos(eta) * Math.sin(latitude0) +
      Math.sin(eta) * Math.cos(latitude0) * Math.sin(pi - longitude0);

    return {
      latitude: Math.asin(c) / RADIANS_PER_DEGREE,
      longitude: this.mathService.normalizeDegrees(
        (precession + pi - Math.atan2(a, b)) / RADIANS_PER_DEGREE,
      ),
    };
  }

  /**
   * Computes lunar perigee (apogee in modern terms) ecliptic coordinates.
   */
  private computeLunarPerigeeCoordinate(julianDayUniversalTime: number): {
    latitude: number;
    longitude: number;
  } {
    const result = nod_aps_ut(
      julianDayUniversalTime,
      constants.SE_MOON,
      SWISS_EPHEMERIS_FLAGS,
      OSCULATING_ORBITAL_ELEMENTS_FLAG,
    );
    if (result.flag < 0) {
      throw new Error(`nod_aps_ut failed for lunar perigee: ${result.error}`);
    }
    return {
      latitude: 0,
      longitude: this.mathService.normalizeDegrees(result.data.perihelion[0]),
    };
  }

  /**
   * An orbital point's geocentric position, from the element its source names
   * in the planet's `nod_aps_ut` answer, which the planet's points share.
   */
  private computeOrbitalPointCoordinate(
    point: CalculatedPoint,
    source: OrbitalPointSource,
    julianDayUniversalTime: number,
  ): { latitude: number; longitude: number } {
    if (this.orbitCache.planet !== source.planet) {
      this.orbitCache = { answers: new Map(), planet: source.planet };
    }
    const key = `${String(source.method)}:${String(julianDayUniversalTime)}`;
    let answer = this.orbitCache.answers.get(key);
    if (answer === undefined) {
      const result = nod_aps_ut(
        julianDayUniversalTime,
        source.planet,
        SWISS_EPHEMERIS_FLAGS,
        source.method,
      );
      if (result.flag < 0) {
        throw new Error(`nod_aps_ut failed for ${point}: ${result.error}`);
      }
      answer = {
        aphelion: result.data.aphelion,
        ascending: result.data.ascending,
        descending: result.data.descending,
        perihelion: result.data.perihelion,
      };
      this.orbitCache.answers.set(key, answer);
    }
    const [longitude = 0, latitude = 0] = answer[source.element];

    return {
      latitude,
      longitude: this.mathService.normalizeDegrees(longitude),
    };
  }

  /**
   * Computes regular lunar node ecliptic coordinates.
   * Adjusts south lunar node longitude by 180°.
   */
  private computeRegularCalculatedPointCoordinate(
    point: CalculatedPoint,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    const swissEphemerisConstant =
      swissEphemerisConstantByCalculatedPoint[point];
    if (swissEphemerisConstant === undefined) {
      throw new Error(
        `No Swiss Ephemeris constant configured for node: ${point}`,
      );
    }
    const result = calc(
      julianDayEphemerisTime,
      swissEphemerisConstant,
      SWISS_EPHEMERIS_FLAGS,
    );
    this.ephemerisConstantsService.assertSwissEphemerisResult(result, {
      body: point,
      tool: "calc",
    });
    const longitude =
      point === "south lunar node"
        ? this.mathService.normalizeDegrees(result.data[0] + 180)
        : this.mathService.normalizeDegrees(result.data[0]);
    return { latitude: 0, longitude };
  }

  /** Whether the point is a deep-sky point, a fixed place in the sky. */
  private isDeepSkyPoint(point: CalculatedPoint): point is DeepSkyPoint {
    return Object.hasOwn(deepSkyPositionByPoint, point);
  }

  // 🌎 Public Methods

  /**
   * Computes single body coordinate at a specific Julian Day ephemeris time.
   * Returns latitude and longitude in ecliptic coordinates.
   */
  public computeBodyCoordinate(
    body: Exclude<Body, CalculatedPoint>,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    const coords = this.getBodyCoordinatesWithDistance(
      body,
      julianDayEphemerisTime,
    );
    return { latitude: coords.latitude, longitude: coords.longitude };
  }

  /**
   * Computes minute-by-minute coordinates for a calculated point.
   * Returns latitude and longitude in ecliptic coordinates.
   */
  public computeCalculatedPointBodyMinutes(args: {
    body: CalculatedPoint;
    end: Moment;
    start: Moment;
  }): CoordinateEphemeris {
    const { body, end, start } = args;
    const coordinateEphemeris: CoordinateEphemeris = {};
    for (const date of this.time.generateMinutes(start, end)) {
      const { julianDayEphemerisTime, julianDayUniversalTime } =
        this.time.dateToJulianDays(date);
      const coord = this.computeCalculatedPointCoordinate(
        body,
        julianDayEphemerisTime,
        julianDayUniversalTime,
      );
      coordinateEphemeris[date.toISOString()] = coord;
    }
    return coordinateEphemeris;
  }

  /**
   * Geocentric distance for a body per minute, in AU from calc() data[2]; throws
   * when calc fails.
   */
  public computeDistanceForBody(args: {
    body: Exclude<Body, CalculatedPoint>;
    end: Moment;
    start: Moment;
  }): DistanceEphemeris {
    const { body, end, start } = args;
    const ephemeris: DistanceEphemeris = {};

    for (const date of this.time.generateMinutes(start, end)) {
      const { julianDayEphemerisTime } = this.time.dateToJulianDays(date);
      const timestamp = date.toISOString();
      const { distance, distanceSpeed } = this.computeBodyCoordinates(
        body,
        julianDayEphemerisTime,
      );
      ephemeris[timestamp] = { distance, distanceSpeed };
    }
    return ephemeris;
  }

  /**
   * Computes body ecliptic coordinates (longitude, latitude, distance).
   * Used internally by horizon and aggregation services.
   */
  public getBodyCoordinatesWithDistance(
    body: Exclude<Body, CalculatedPoint>,
    julianDayEphemerisTime: number,
  ): {
    distance: number;
    distanceSpeed: number;
    latitude: number;
    longitude: number;
  } {
    return this.computeBodyCoordinates(body, julianDayEphemerisTime);
  }

  /**
   * Apparent ecliptic position from sea level rather than Earth's center;
   * `set_topo` is global state, so it is set on every call.
   */
  public getTopocentricBodyCoordinates(args: {
    body: Exclude<Body, CalculatedPoint>;
    julianDayEphemerisTime: number;
    observerLatitude: number;
    observerLongitude: number;
  }): { distance: number; latitude: number; longitude: number } {
    const {
      body,
      julianDayEphemerisTime,
      observerLatitude,
      observerLongitude,
    } = args;
    set_topo(observerLongitude, observerLatitude, OBSERVER_ELEVATION_METERS);
    return this.computeBodyCoordinates(
      body,
      julianDayEphemerisTime,
      TOPOCENTRIC_EPHEMERIS_FLAGS,
    );
  }
}
