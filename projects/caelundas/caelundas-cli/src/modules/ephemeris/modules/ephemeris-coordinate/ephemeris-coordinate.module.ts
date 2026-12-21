import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../ephemeris-constants/ephemeris-constants.module";
import { EphemerisTimeModule } from "../ephemeris-time/ephemeris-time.module";
import { MathModule } from "../math/math.module";

import { EphemerisCoordinateService } from "./ephemeris-coordinate.service";

/**
 * Ephemeris coordinate module: body and node coordinate computation for equatorial and ecliptic coordinates.
 */
@Module({
  controllers: [],
  exports: [EphemerisCoordinateService],
  imports: [EphemerisConstantsModule, EphemerisTimeModule, MathModule],
  providers: [EphemerisCoordinateService],
})
export class EphemerisCoordinateModule {}
