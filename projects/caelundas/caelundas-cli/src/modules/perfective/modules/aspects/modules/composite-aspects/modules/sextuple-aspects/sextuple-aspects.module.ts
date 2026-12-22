import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { SextupleAspectsComposerService } from "./sextuple-aspects-composer.service";
import { SextupleAspectsService } from "./sextuple-aspects.service";

/**
 * NestJS module for 6-body compound aspect pattern detection.
 * Exports {@link SextupleAspectsService} which identifies Hexagram (Star of David)
 * configurations from trine and sextile aspects among six celestial bodies.
 */
@Module({
  controllers: [],
  exports: [SextupleAspectsService],
  imports: [
    EphemerisConstantsModule,
    MathModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [SextupleAspectsComposerService, SextupleAspectsService],
})
export class SextupleAspectsModule {}
