import { Module } from "@nestjs/common";

import { EphemerisTimeService } from "./ephemeris-time.service";

/**
 * Ephemeris time module: time conversion and iteration utilities for ephemeris calculations.
 */
@Module({
  controllers: [],
  exports: [EphemerisTimeService],
  imports: [],
  providers: [EphemerisTimeService],
})
export class EphemerisTimeModule {}
