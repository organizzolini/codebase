import { Module } from "@nestjs/common";

import { SkyfieldSiderealTimeService } from "./skyfield-sidereal-time.service";

/**
 * Skyfield sidereal time module: tells where the sky stands for a place and moment, as sidereal time.
 */
@Module({
  controllers: [],
  exports: [SkyfieldSiderealTimeService],
  imports: [],
  providers: [SkyfieldSiderealTimeService],
})
export class SkyfieldSiderealTimeModule {}
