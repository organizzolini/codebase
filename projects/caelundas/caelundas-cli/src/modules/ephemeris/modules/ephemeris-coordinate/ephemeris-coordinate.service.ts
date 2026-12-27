import { Injectable } from "@nestjs/common";
import _ from "lodash";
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
import { DAYS_PER_CENTURY, JULIAN_DAY_J2000 } from "../math/math.constants";
import { MathService } from "../math/math.service";

import {
  COORDINATES_CACHE_LIMIT,
  deepSkyPositionByPoint,
  ORBIT_CACHE_LIMIT,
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
    private readonly ephemerisTimeService: EphemerisTimeService,
    private readonly mathService: MathService,
  ) {}

  // 🔐 Private Fields

  /** Coordinates read one minute at a time, by body and minute. */
  private readonly coordinatesCache = new Map<
    string,
    { latitude: number; longitude: number }
  >();

  /**
   * `nod_aps_ut` answers by planet, method and minute, shared by the points of
   * one orbit: its four non-focal points read one call a minute.
   */
  private readonly orbitCache = new Map<string, OrbitalPointElements>();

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

  /** A body's or point's ecliptic coordinates at one minute. */
  private computeCoordinates(
    body: Body,
    minute: Moment,
  ): { latitude: number; longitude: number } {
    const { julianDayEphemerisTime, julianDayUniversalTime } =
      this.ephemerisTimeService.dateToJulianDays(minute);
    if (this.ephemerisConstantsService.isCalculatedPoint(body)) {
      return this.computeCalculatedPointCoordinate(
        body,
        julianDayEphemerisTime,
        julianDayUniversalTime,
      );
    }
    const { latitude, longitude } = this.computeBodyCoordinates(
      body,
      julianDayEphemerisTime,
    );
    return { latitude, longitude };
  }

  /**
   * A deep-sky point's ecliptic position of date: its J2000 equatorial position
   * turned into ecliptic coordinates, then precessed (Meeus, chapter 21).
   */
  private computeDeepSkyCoordinate(
    point: DeepSkyPoint,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    return this.mathService.getPrecessedEclipticPosition({
      ...deepSkyPositionByPoint[point],
      centuries: (julianDayEphemerisTime - JULIAN_DAY_J2000) / DAYS_PER_CENTURY,
    });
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
    const key = `${String(source.planet)}:${String(source.method)}:${String(julianDayUniversalTime)}`;
    let answer = this.orbitCache.get(key);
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
      if (this.orbitCache.size >= ORBIT_CACHE_LIMIT) {
        this.orbitCache.clear();
      }
      this.orbitCache.set(key, answer);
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
   * A body's ecliptic coordinates at every minute, each computed once, when it
   * is first read.
   */
  public computeBodyMinutes(args: {
    body: Body;
    end: Moment;
    start: Moment;
  }): CoordinateEphemeris {
    const { body, end, start } = args;
    const ephemeris: CoordinateEphemeris = {};
    for (const date of this.ephemerisTimeService.generateMinutes(start, end)) {
      Object.defineProperty(
        ephemeris,
        this.ephemerisTimeService.toEphemerisTimestamp(date),
        {
          enumerable: true,
          get: _.once(() => this.computeCoordinates(body, date)),
        },
      );
    }
    return ephemeris;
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

    for (const date of this.ephemerisTimeService.generateMinutes(start, end)) {
      const { julianDayEphemerisTime } =
        this.ephemerisTimeService.dateToJulianDays(date);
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
   * A body's ecliptic coordinates at one minute, remembered, since the searches
   * of one body's many pairs and zones probe the same minutes.
   */
  public getCoordinatesAt(
    body: Body,
    minute: Moment,
  ): { latitude: number; longitude: number } {
    const key = `${body}:${String(minute.valueOf())}`;
    const remembered = this.coordinatesCache.get(key);
    if (remembered !== undefined) {
      return remembered;
    }
    const coordinates = this.computeCoordinates(body, minute);
    if (this.coordinatesCache.size >= COORDINATES_CACHE_LIMIT) {
      this.coordinatesCache.clear();
    }
    this.coordinatesCache.set(key, coordinates);
    return coordinates;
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

  /** True obliquity of the ecliptic at a minute, in degrees, nutation included. */
  public getTrueObliquity(minute: Moment): number {
    const { julianDayEphemerisTime } =
      this.ephemerisTimeService.dateToJulianDays(minute.clone());
    const result = calc(julianDayEphemerisTime, constants.SE_ECL_NUT, 0);
    if (result.flag < 0) {
      throw new Error(`calc failed for the obliquity: ${result.error}`);
    }
    return result.data[0];
  }
}
