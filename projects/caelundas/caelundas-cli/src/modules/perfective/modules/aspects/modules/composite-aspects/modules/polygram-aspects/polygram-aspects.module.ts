import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectEventFormattingModule } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { PolygramAspectsService } from "./polygram-aspects.service";

/**
 * NestJS module for the star patterns of five and six bodies.
 * Exports {@link PolygramAspectsService} which detects pentagrams and hexagrams.
 */
@Module({
  controllers: [],
  exports: [PolygramAspectsService],
  imports: [
    AspectEventFormattingModule,
    CompoundShapesModule,
    EphemerisConstantsModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [PolygramAspectsService],
})
export class PolygramAspectsModule {}
