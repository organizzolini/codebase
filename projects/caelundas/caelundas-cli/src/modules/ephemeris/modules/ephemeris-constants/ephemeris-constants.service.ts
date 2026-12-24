import { Injectable } from "@nestjs/common";
import _ from "lodash";
import { constants } from "sweph";

import {
  analyticalLunarPoints,
  azimuthElevationBodies,
  EphemerisUnavailableError,
  swissEphemerisConstantByAsteroid,
  swissEphemerisConstantByPlanet,
} from "../../ephemeris.constants";

import {
  maximumSpeedByBody,
  maximumSpeedFromSunByBody,
} from "./ephemeris-bodies.constants";
import {
  bodies,
  calculatedPoints,
  lunarPhases,
  signs,
  symbolByDecan,
} from "./symbol-ephemeris.constants";

import type {
  AzimuthElevationEphemerisBody,
  Body,
  CalculatedPoint,
  Decan,
  LunarPhase,
  Sign,
  SwissEphemerisSubject,
} from "../../ephemeris.types";

/**
 * Body and calculated point constant lookups and classification predicates for Swiss Ephemeris.
 */
@Injectable()
export class EphemerisConstantsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  private readonly bodyByDisplayName: ReadonlyMap<string, Body> = new Map(
    bodies.map((body) => [this.bodyDisplayName(body), body]),
  );
  private readonly calculatedPointSet: ReadonlySet<string> = new Set<string>(
    calculatedPoints,
  );
  private readonly horizonBodySet: ReadonlySet<string> = new Set<string>(
    azimuthElevationBodies,
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris
   * files; a built-in fallback throws `EphemerisUnavailableError`, except for
   * the lunar points computed analytically, which need no files.
   */
  public assertSwissEphemerisResult(
    result: { error: string; flag: number },
    subject: SwissEphemerisSubject,
  ): void {
    if (result.flag < 0) {
      throw new Error(
        `${subject.tool} failed for ${subject.body}: ${result.error}`,
      );
    }

    if (
      (result.flag & constants.SEFLG_SWIEPH) === 0 &&
      !analyticalLunarPoints.has(subject.body)
    ) {
      throw new EphemerisUnavailableError(subject, result.error);
    }
  }

  /**
   * Names a body as every summary, description and tag does, via lodash start
   * case.
   */
  public bodyDisplayName(body: string): string {
    return _.startCase(body);
  }

  /**
   * Inverts `bodyDisplayName`: returns the body a display name belongs to, or
   * `undefined` when the name is not a body's canonical display name.
   */
  public bodyFromDisplayName(displayName: string): Body | undefined {
    return this.bodyByDisplayName.get(displayName);
  }

  /** The most degrees a day two bodies can close on each other. */
  public getMaximumRelativeSpeed(body1: Body, body2: Body): number {
    const fromSun =
      body1 === "sun"
        ? maximumSpeedFromSunByBody[body2]
        : body2 === "sun"
          ? maximumSpeedFromSunByBody[body1]
          : undefined;

    return fromSun ?? maximumSpeedByBody[body1] + maximumSpeedByBody[body2];
  }

  /**
   * Looks up the Swiss Ephemeris constant for a body that is not a calculated point; throws when none
   * exists or comets are requested.
   */
  public getSwissEphemerisConstantForBody(
    body: Exclude<Body, CalculatedPoint>,
  ): number {
    const planetConstant = (
      swissEphemerisConstantByPlanet as Partial<Record<string, number>>
    )[body];
    if (planetConstant !== undefined) {
      return planetConstant;
    }
    const asteroidConstant = (
      swissEphemerisConstantByAsteroid as Partial<Record<string, number>>
    )[body];
    if (asteroidConstant !== undefined) {
      return asteroidConstant;
    }
    throw new Error(
      `No Swiss Ephemeris constant for body "${body}". Comets are not supported.`,
    );
  }

  /**
   * Narrows an arbitrary string to the `Body` union at runtime.
   */
  public isBody(body: string): body is Body {
    return (bodies as readonly string[]).includes(body);
  }

  /**
   * Checks whether a body string is a calculated point: a node, apsis, focus, or deep-sky point.
   */
  public isCalculatedPoint(body: string): body is CalculatedPoint {
    return this.calculatedPointSet.has(body);
  }

  /**
   * Narrows an arbitrary string to the `Decan` union at runtime.
   */
  public isDecan(decan: string): decan is Decan {
    return Object.hasOwn(symbolByDecan, decan);
  }

  /**
   * Checks whether a body gets a horizon (azimuth/elevation) ephemeris: the Sun or the Moon.
   */
  public isHorizonBody(body: string): body is AzimuthElevationEphemerisBody {
    return this.horizonBodySet.has(body);
  }

  /**
   * Narrows an arbitrary string to the `LunarPhase` union at runtime.
   */
  public isLunarPhase(lunarPhase: string): lunarPhase is LunarPhase {
    return (lunarPhases as readonly string[]).includes(lunarPhase);
  }

  /**
   * Narrows an arbitrary string to the `Sign` union at runtime.
   */
  public isSign(sign: string): sign is Sign {
    return (signs as readonly string[]).includes(sign);
  }
}
