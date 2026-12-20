import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { MinorAspectsComposerService } from "./minor-aspects-composer.service";

/**
 * NestJS module providing MinorAspectsComposerService. Exports {@link MinorAspectsComposerService}.
 */
@Module({
  controllers: [],
  exports: [MinorAspectsComposerService],
  imports: [
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [MinorAspectsComposerService],
})
export class MinorAspectsComposerModule {}
