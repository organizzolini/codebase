import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";

import { AspectsUtilitiesService } from "./aspects-utilities.service";
import { AspectCalculationSupportModule } from "./modules/aspect-calculation-support/aspect-calculation-support.module";
import { AspectEventFormattingModule } from "./modules/aspect-event-formatting/aspect-event-formatting.module";
import { AspectGraphModule } from "./modules/aspect-graph/aspect-graph.module";

/**
 * NestJS module providing core aspect detection utilities.
 * Exports {@link AspectsUtilitiesService} for orb checking and aspect-phase classification.
 */
@Module({
  controllers: [],
  exports: [
    AspectCalculationSupportModule,
    AspectEventFormattingModule,
    AspectGraphModule,
    AspectsUtilitiesService,
  ],
  imports: [
    EphemerisModule,
    MathModule,
    AspectCalculationSupportModule,
    AspectGraphModule,
    AspectEventFormattingModule,
  ],
  providers: [AspectsUtilitiesService],
})
export class AspectsUtilitiesModule {}
