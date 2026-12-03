import { Module } from "@nestjs/common";

import { NightSkyModule } from "../night-sky/night-sky.module";

import { SkyfieldResolver } from "./skyfield.resolver";
import { SkyfieldService } from "./skyfield.service";

/**
 * Skyfield module: serves the `skyfield` query beside `nightSky`, from the
 * same star catalog.
 */
@Module({
  controllers: [],
  exports: [SkyfieldService],
  imports: [NightSkyModule],
  providers: [SkyfieldResolver, SkyfieldService],
})
export class SkyfieldModule {}
