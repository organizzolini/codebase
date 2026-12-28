import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";

import { ProgressiveAspectService } from "./progressive-aspect.service";

/**
 * Builds the progressive aspect events the aspect detectors share. Exports
 * {@link ProgressiveAspectService}.
 */
@Module({
  controllers: [],
  exports: [ProgressiveAspectService],
  imports: [EphemerisConstantsModule, ProgressiveUtilitiesModule],
  providers: [ProgressiveAspectService],
})
export class ProgressiveAspectModule {}
