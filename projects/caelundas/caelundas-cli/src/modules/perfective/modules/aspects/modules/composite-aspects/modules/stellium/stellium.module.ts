import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { StelliumService } from "./stellium.service";

/**
 * NestJS module for stellium configuration detection.
 * Exports {@link StelliumService} which identifies concentrations of 3 or more
 * celestial bodies in close conjunction as maximal cliques of active conjunctions.
 */
@Module({
  controllers: [],
  exports: [StelliumService],
  imports: [
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [StelliumService],
})
export class StelliumModule {}
