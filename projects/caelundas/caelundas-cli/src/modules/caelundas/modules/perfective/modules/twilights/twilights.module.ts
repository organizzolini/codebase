import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { ProgressiveUtilitiesModule } from "../../../progressive-utilities/progressive-utilities.module";

import { TwilightsBuilderModule } from "./modules/twilights-builder/twilights-builder.module";
import { TwilightsComposerModule } from "./modules/twilights-composer/twilights-composer.module";
import { TwilightsDetectorModule } from "./modules/twilights-detector/twilights-detector.module";
import { TwilightsService } from "./twilights.service";

/**
 * NestJS module for solar twilight event detection.
 * Exports {@link TwilightsService} which identifies astronomical, nautical, and civil
 * dawn and dusk transitions based on solar depression angles.
 */
@Module({
  controllers: [],
  exports: [TwilightsService],
  imports: [
    TwilightsDetectorModule,
    TwilightsComposerModule,
    TwilightsBuilderModule,
    BoundarySearchModule,
    EphemerisModule,
    MathModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [TwilightsService],
})
export class TwilightsModule {}
