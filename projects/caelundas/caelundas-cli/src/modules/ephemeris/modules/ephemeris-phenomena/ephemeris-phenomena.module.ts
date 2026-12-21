import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../ephemeris-constants/ephemeris-constants.module";
import { EphemerisTimeModule } from "../ephemeris-time/ephemeris-time.module";

import { EphemerisPhenomenaService } from "./ephemeris-phenomena.service";

/**
 * Ephemeris phenomena module: pheno-based illumination fraction calculations.
 */
@Module({
  controllers: [],
  exports: [EphemerisPhenomenaService],
  imports: [EphemerisConstantsModule, EphemerisTimeModule],
  providers: [EphemerisPhenomenaService],
})
export class EphemerisPhenomenaModule {}
