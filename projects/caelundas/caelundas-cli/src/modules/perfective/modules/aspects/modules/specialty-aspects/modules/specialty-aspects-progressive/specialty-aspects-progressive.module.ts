import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";
import { ProgressiveAspectModule } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { SpecialtyAspectsProgressiveService } from "./specialty-aspects-progressive.service";

/**
 * NestJS module providing SpecialtyAspectsProgressiveService. Exports {@link SpecialtyAspectsProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsProgressiveService],
  imports: [
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    ProgressiveAspectModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [SpecialtyAspectsProgressiveService],
})
export class SpecialtyAspectsProgressiveModule {}
