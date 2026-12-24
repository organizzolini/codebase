import { Module } from "@nestjs/common";

import { SkyfieldEclipticModule } from "../skyfield-ecliptic/skyfield-ecliptic.module";

import { SkyfieldWheelService } from "./skyfield-wheel.service";

/**
 * Skyfield wheel module: places the Wheel of the Year along the ecliptic.
 */
@Module({
  controllers: [],
  exports: [SkyfieldWheelService],
  imports: [SkyfieldEclipticModule],
  providers: [SkyfieldWheelService],
})
export class SkyfieldWheelModule {}
