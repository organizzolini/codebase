import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";

import { MinorAspectsService } from "./minor-aspects.service";
import { MinorAspectsComposerModule } from "./modules/minor-aspects-composer/minor-aspects-composer.module";
import { MinorAspectsEventModule } from "./modules/minor-aspects-event/minor-aspects-event.module";
import { MinorAspectsProgressiveModule } from "./modules/minor-aspects-progressive/minor-aspects-progressive.module";

/**
 * NestJS module for minor aspect event detection.
 * Exports {@link MinorAspectsService} which detects semi-sextile (30°), semi-square (45°),
 * sesquiquadrate (135°), and quincunx (150°) with narrower orbs than major aspects.
 */
@Module({
  controllers: [],
  exports: [MinorAspectsService],
  imports: [
    MinorAspectsProgressiveModule,
    MinorAspectsEventModule,
    MinorAspectsComposerModule,
    EphemerisModule,
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [MinorAspectsService],
})
export class MinorAspectsModule {}
