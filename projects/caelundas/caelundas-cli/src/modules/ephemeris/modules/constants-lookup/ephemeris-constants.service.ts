import { Injectable } from "@nestjs/common";
import { constants } from "sweph";

import {
  azimuthElevationBodies,
  nodes,
} from "../../../caelundas/caelundas.constants";
import {
  EphemerisUnavailableError,
  swissEphemerisConstantByAsteroid,
  swissEphemerisConstantByPlanet,
} from "../../ephemeris.constants";

import type { Body, Node } from "../../../caelundas/caelundas.types";
import type {
  AzimuthElevationEphemerisBody,
  SwissEphemerisSubject,
} from "../../ephemeris.types";

/**
 * Body and node constant lookups and classification predicates for Swiss Ephemeris.
 */
@Injectable()
export class EphemerisConstantsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  private readonly horizonBodySet: ReadonlySet<string> = new Set<string>(
    azimuthElevationBodies,
  );
  private readonly nodeSet: ReadonlySet<string> = new Set<string>(nodes);

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris
   * files; a built-in fallback throws `EphemerisUnavailableError`.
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

    if ((result.flag & constants.SEFLG_SWIEPH) === 0) {
      throw new EphemerisUnavailableError(subject, result.error);
    }
  }

  /**
   * Looks up the Swiss Ephemeris constant for a non-node body; throws when none
   * exists or comets are requested.
   */
  public getSwissEphemerisConstantForBody(body: Exclude<Body, Node>): number {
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
   * Checks whether a body gets a horizon (azimuth/elevation) ephemeris: the Sun or the Moon.
   */
  public isHorizonBody(body: string): body is AzimuthElevationEphemerisBody {
    return this.horizonBodySet.has(body);
  }

  /**
   * Checks whether a body string represents a lunar node or other specialized node.
   */
  public isNode(body: string): body is Node {
    return this.nodeSet.has(body);
  }
}
