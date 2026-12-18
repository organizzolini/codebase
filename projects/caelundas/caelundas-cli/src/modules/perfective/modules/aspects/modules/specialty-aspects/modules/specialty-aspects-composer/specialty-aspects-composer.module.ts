import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { SpecialtyAspectsComposerService } from "./specialty-aspects-composer.service";

/**
 * NestJS module providing SpecialtyAspectsComposerService. Exports {@link SpecialtyAspectsComposerService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsComposerService],
  imports: [EphemerisConstantsModule, AspectsUtilitiesModule, EphemerisModule],
  providers: [SpecialtyAspectsComposerService],
})
export class SpecialtyAspectsComposerModule {}
