import { Injectable } from "@nestjs/common";
import { SiderealTime } from "astronomy-engine";

import { DEGREES_PER_HOUR } from "../../skyfield.constants";

/**
 * Tells where the sky stands for a place and moment, as sidereal time.
 */
@Injectable()
export class SkyfieldSiderealTimeService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Local apparent sidereal time in degrees, from 0 up to 360.
   */
  public localDegrees(date: Date, longitudeDegrees: number): number {
    const degrees = SiderealTime(date) * DEGREES_PER_HOUR + longitudeDegrees;

    return ((degrees % 360) + 360) % 360;
  }
}
