import { Injectable } from "@nestjs/common";
import { calc, constants, nod_aps_ut, set_topo } from "sweph";

import {
  OBSERVER_ELEVATION_METERS,
  OSCULATING_ORBITAL_ELEMENTS_FLAG,
  SWISS_EPHEMERIS_FLAGS,
  swissEphemerisConstantByNode,
  TOPOCENTRIC_EPHEMERIS_FLAGS,
} from "../../ephemeris.constants";
import { EphemerisConstantsService } from "../constants-lookup/ephemeris-constants.service";
import { MathService } from "../math/math.service";
import { EphemerisResultService } from "../results/ephemeris-result.service";
import { EphemerisTimeService } from "../time/ephemeris-time.service";

import type { Body, Node } from "../../../caelundas/caelundas.types";
import type {
  CoordinateEphemeris,
  DistanceEphemeris,
} from "../../ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Body and node coordinate computation for equatorial and ecliptic coordinates.
 */
@Injectable()
export class EphemerisCoordinateService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly time: EphemerisTimeService,
    private readonly mathService: MathService,
    private readonly results: EphemerisResultService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Computes body ecliptic coordinates (longitude, latitude, distance) with the given flags.
   */
  private computeBodyCoordinates(
    body: Exclude<Body, Node>,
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
    this.results.assertSwissEphemerisResult(result, { body, tool: "calc" });
    return {
      distance: result.data[2],
      distanceSpeed: result.data[5],
      latitude: result.data[1],
      longitude: result.data[0],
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
   * Computes node coordinate (lunar node or perigee).
   * Dispatches to the appropriate computation based on node type.
   */
  private computeNodeCoordinate(
    node: Node,
    julianDayEphemerisTime: number,
    julianDayUniversalTime: number,
  ): { latitude: number; longitude: number } {
    if (node === "lunar perigee") {
      return this.computeLunarPerigeeCoordinate(julianDayUniversalTime);
    }
    return this.computeRegularNodeCoordinate(node, julianDayEphemerisTime);
  }

  /**
   * Computes regular lunar/solar node ecliptic coordinates.
   * Adjusts south lunar node longitude by 180°.
   */
  private computeRegularNodeCoordinate(
    node: Node,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    const swissEphemerisConstant = swissEphemerisConstantByNode[node];
    if (swissEphemerisConstant === null) {
      throw new Error(
        `No Swiss Ephemeris constant configured for node: ${node}`,
      );
    }
    const result = calc(
      julianDayEphemerisTime,
      swissEphemerisConstant,
      SWISS_EPHEMERIS_FLAGS,
    );
    this.results.assertSwissEphemerisResult(result, {
      body: node,
      tool: "calc",
    });
    const longitude =
      node === "south lunar node"
        ? this.mathService.normalizeDegrees(result.data[0] + 180)
        : this.mathService.normalizeDegrees(result.data[0]);
    return { latitude: 0, longitude };
  }

  // 🌎 Public Methods

  /**
   * Computes single body coordinate at a specific Julian Day ephemeris time.
   * Returns latitude and longitude in ecliptic coordinates.
   */
  public computeBodyCoordinate(
    body: Exclude<Body, Node>,
    julianDayEphemerisTime: number,
  ): { latitude: number; longitude: number } {
    const coords = this.getBodyCoordinatesWithDistance(
      body,
      julianDayEphemerisTime,
    );
    return { latitude: coords.latitude, longitude: coords.longitude };
  }

  /**
   * Geocentric distance for a body per minute, in AU from calc() data[2]; throws
   * when calc fails.
   */
  public computeDistanceForBody(args: {
    body: Exclude<Body, Node>;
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
   * Computes minute-by-minute coordinates for a node (lunar/solar nodes and lunar perigee).
   * Returns latitude (always 0 for nodes) and longitude in ecliptic coordinates.
   */
  public computeNodeBodyMinutes(args: {
    body: Node;
    end: Moment;
    start: Moment;
  }): CoordinateEphemeris {
    const { body, end, start } = args;
    const coordinateEphemeris: CoordinateEphemeris = {};
    for (const date of this.time.generateMinutes(start, end)) {
      const { julianDayEphemerisTime, julianDayUniversalTime } =
        this.time.dateToJulianDays(date);
      const coord = this.computeNodeCoordinate(
        body,
        julianDayEphemerisTime,
        julianDayUniversalTime,
      );
      coordinateEphemeris[date.toISOString()] = coord;
    }
    return coordinateEphemeris;
  }

  /**
   * Computes body ecliptic coordinates (longitude, latitude, distance).
   * Used internally by horizon and aggregation services.
   */
  public getBodyCoordinatesWithDistance(
    body: Exclude<Body, Node>,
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
    body: Exclude<Body, Node>;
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
