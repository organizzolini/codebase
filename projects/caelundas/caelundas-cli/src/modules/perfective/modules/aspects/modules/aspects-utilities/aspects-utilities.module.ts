import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";

import { AspectsUtilitiesService } from "./aspects-utilities.service";
import { AspectCalculationSupportModule } from "./modules/aspect-calculation-support/aspect-calculation-support.module";
import { AspectEphemerisModule } from "./modules/aspect-ephemeris/aspect-ephemeris.module";
import { AspectEventFormattingModule } from "./modules/aspect-event-formatting/aspect-event-formatting.module";
import { AspectGraphModule } from "./modules/aspect-graph/aspect-graph.module";
import { AspectPhaseEmojiModule } from "./modules/aspect-phase-emoji/aspect-phase-emoji.module";
import { CompoundPhaseModule } from "./modules/compound-phase/compound-phase.module";
import { ProgressiveCompoundEventModule } from "./modules/progressive-compound-event/progressive-compound-event.module";

/**
 * NestJS module providing core aspect detection utilities.
 * Exports {@link AspectsUtilitiesService} for orb checking and aspect-phase classification.
 */
@Module({
  controllers: [],
  exports: [
    AspectEphemerisModule,
    AspectCalculationSupportModule,
    AspectEventFormattingModule,
    AspectPhaseEmojiModule,
    AspectGraphModule,
    AspectsUtilitiesService,
    CompoundPhaseModule,
    ProgressiveCompoundEventModule,
  ],
  imports: [
    EphemerisModule,
    MathModule,
    AspectCalculationSupportModule,
    AspectEphemerisModule,
    AspectGraphModule,
    CompoundPhaseModule,
    ProgressiveCompoundEventModule,
    AspectEventFormattingModule,
    AspectPhaseEmojiModule,
  ],
  providers: [AspectsUtilitiesService],
})
export class AspectsUtilitiesModule {}
