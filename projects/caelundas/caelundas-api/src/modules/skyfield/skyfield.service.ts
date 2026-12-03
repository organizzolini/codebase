import { Inject, Injectable } from "@nestjs/common";

import { NightSkyService } from "../night-sky/night-sky.service";

import type { SkyfieldInput } from "./modules/options/skyfield-input.entities";
import type { SkyfieldEntity } from "./skyfield.entities";

/**
 * Serves the skyfield from the catalog `NightSkyService` holds in memory.
 */
@Injectable()
export class SkyfieldService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(NightSkyService) private readonly nightSkyService: NightSkyService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Builds the skyfield for a query.
   */
  public build(input: SkyfieldInput): SkyfieldEntity {
    return this.nightSkyService.build(input);
  }
}
