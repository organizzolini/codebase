import { Module } from "@nestjs/common";

import { EphemerisCoordinateModule } from "../ephemeris-coordinate/ephemeris-coordinate.module";
import { EphemerisTimeModule } from "../ephemeris-time/ephemeris-time.module";

import { EphemerisHorizonService } from "./ephemeris-horizon.service";

/**
 * Ephemeris horizon module: horizontal coordinate (azimuth, elevation) calculations for observer-relative positions.
 */
@Module({
  controllers: [],
  exports: [EphemerisHorizonService],
  imports: [EphemerisCoordinateModule, EphemerisTimeModule],
  providers: [EphemerisHorizonService],
})
export class EphemerisHorizonModule {}
