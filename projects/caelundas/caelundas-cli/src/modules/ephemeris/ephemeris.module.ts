import { Module } from "@nestjs/common";

import { EphemerisService } from "./ephemeris.service";
import { EphemerisAggregationModule } from "./modules/ephemeris-aggregation/ephemeris-aggregation.module";
import { EphemerisConstantsModule } from "./modules/ephemeris-constants/ephemeris-constants.module";
import { EphemerisCoordinateModule } from "./modules/ephemeris-coordinate/ephemeris-coordinate.module";
import { EphemerisDownloadModule } from "./modules/ephemeris-download/ephemeris-download.module";
import { EphemerisHorizonModule } from "./modules/ephemeris-horizon/ephemeris-horizon.module";
import { EphemerisPhenomenaModule } from "./modules/ephemeris-phenomena/ephemeris-phenomena.module";
import { EphemerisTimeModule } from "./modules/ephemeris-time/ephemeris-time.module";
import { MathModule } from "./modules/math/math.module";

/**
 * NestJS module providing Swiss Ephemeris astronomical calculations.
 * Exports {@link EphemerisService} for computing planetary positions and illumination.
 */
@Module({
  controllers: [],
  exports: [EphemerisService],
  imports: [
    EphemerisDownloadModule,
    MathModule,
    EphemerisTimeModule,
    EphemerisConstantsModule,
    EphemerisCoordinateModule,
    EphemerisHorizonModule,
    EphemerisPhenomenaModule,
    EphemerisAggregationModule,
  ],
  providers: [EphemerisService],
})
export class EphemerisModule {}
