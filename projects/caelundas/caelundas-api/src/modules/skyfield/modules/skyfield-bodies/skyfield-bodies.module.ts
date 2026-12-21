import { Module } from "@nestjs/common";

import { SkyfieldBodiesService } from "./skyfield-bodies.service";

/**
 * Computes geocentric sky coordinates for all twenty celestial bodies via Swiss Ephemeris.
 */
@Module({
  controllers: [],
  exports: [SkyfieldBodiesService],
  imports: [],
  providers: [SkyfieldBodiesService],
})
export class SkyfieldBodiesModule {}
