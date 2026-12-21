import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../ephemeris-constants/ephemeris-constants.module";
import { EphemerisCoordinateModule } from "../ephemeris-coordinate/ephemeris-coordinate.module";
import { EphemerisHorizonModule } from "../ephemeris-horizon/ephemeris-horizon.module";
import { EphemerisPhenomenaModule } from "../ephemeris-phenomena/ephemeris-phenomena.module";
import { EphemerisTimeModule } from "../ephemeris-time/ephemeris-time.module";

import { EphemerisAggregationService } from "./ephemeris-aggregation.service";

/**
 * Ephemeris aggregation module: single-pass multi-feature ephemeris aggregation orchestrator.
 */
@Module({
  controllers: [],
  exports: [EphemerisAggregationService],
  imports: [
    EphemerisConstantsModule,
    EphemerisCoordinateModule,
    EphemerisHorizonModule,
    EphemerisPhenomenaModule,
    EphemerisTimeModule,
  ],
  providers: [EphemerisAggregationService],
})
export class EphemerisAggregationModule {}
