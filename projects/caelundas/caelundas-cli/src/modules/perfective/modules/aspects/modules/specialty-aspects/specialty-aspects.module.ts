import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";

import { SpecialtyAspectsComposerModule } from "./modules/specialty-aspects-composer/specialty-aspects-composer.module";
import { SpecialtyAspectsEventModule } from "./modules/specialty-aspects-event/specialty-aspects-event.module";
import { SpecialtyAspectsProgressiveModule } from "./modules/specialty-aspects-progressive/specialty-aspects-progressive.module";
import { SpecialtyAspectsService } from "./specialty-aspects.service";

/**
 * NestJS module for specialty (harmonic) aspect event detection.
 * Exports {@link SpecialtyAspectsService} which detects quintile (72°), biquintile (144°),
 * septile (~51.4°), and novile (40°) using narrower orbs than standard aspects.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsService],
  imports: [
    SpecialtyAspectsProgressiveModule,
    SpecialtyAspectsEventModule,
    SpecialtyAspectsComposerModule,
    EphemerisModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [SpecialtyAspectsService],
})
export class SpecialtyAspectsModule {}
