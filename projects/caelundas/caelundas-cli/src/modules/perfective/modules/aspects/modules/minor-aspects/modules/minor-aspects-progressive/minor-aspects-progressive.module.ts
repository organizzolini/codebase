import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";
import { ProgressiveAspectModule } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { MinorAspectsProgressiveService } from "./minor-aspects-progressive.service";

/**
 * NestJS module providing MinorAspectsProgressiveService. Exports {@link MinorAspectsProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [MinorAspectsProgressiveService],
  imports: [
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    ProgressiveAspectModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [MinorAspectsProgressiveService],
})
export class MinorAspectsProgressiveModule {}
