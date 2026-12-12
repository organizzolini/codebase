import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";

import { AspectsUtilitiesService } from "./aspects-utilities.service";
import { AspectCalculationSupportService } from "./modules/calculation/aspect-calculation-support.service";
import { AspectEphemerisService } from "./modules/calculation/aspect-ephemeris.service";
import { AspectGraphService } from "./modules/calculation/aspect-graph.service";
import { CompoundPhaseService } from "./modules/compound-phases/compound-phase.service";
import { ProgressiveCompoundEventService } from "./modules/compound-phases/progressive-compound-event.service";
import { AspectEventFormattingService } from "./modules/formatting/aspect-event-formatting.service";
import { AspectPhaseEmojiService } from "./modules/formatting/aspect-phase-emoji.service";

/**
 * NestJS module providing core aspect detection utilities.
 * Exports {@link AspectsUtilitiesService} for orb checking and aspect-phase classification.
 */
@Module({
  controllers: [],
  exports: [
    AspectEphemerisService,
    AspectCalculationSupportService,
    AspectEventFormattingService,
    AspectPhaseEmojiService,
    AspectGraphService,
    AspectsUtilitiesService,
    CompoundPhaseService,
    ProgressiveCompoundEventService,
  ],
  imports: [EphemerisModule, MathModule],
  providers: [
    AspectEphemerisService,
    AspectCalculationSupportService,
    AspectEventFormattingService,
    AspectPhaseEmojiService,
    AspectGraphService,
    AspectsUtilitiesService,
    CompoundPhaseService,
    ProgressiveCompoundEventService,
  ],
})
export class AspectsUtilitiesModule {}
