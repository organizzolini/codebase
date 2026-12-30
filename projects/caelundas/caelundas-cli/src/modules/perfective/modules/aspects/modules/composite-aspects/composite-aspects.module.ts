import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { COMPOSITE_ASPECT_DETECTORS_TOKEN } from "../../aspects.constants";
import { AspectEventFormattingModule } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";

import { CompositeAspectsService } from "./composite-aspects.service";
import { CompoundPatternsModule } from "./modules/compound-patterns/compound-patterns.module";
import { CompoundPatternsService } from "./modules/compound-patterns/compound-patterns.service";
import { StelliumModule } from "./modules/stellium/stellium.module";
import { StelliumService } from "./modules/stellium/stellium.service";

import type { CompositeAspectDetector } from "../../aspects.types";

/**
 * Orchestrates multi-body composite aspect detection from triple patterns through stelliums.
 */
@Module({
  controllers: [],
  exports: [CompositeAspectsService],
  imports: [
    AspectEventFormattingModule,
    CompoundPatternsModule,
    ProgressiveUtilitiesModule,
    StelliumModule,
  ],
  providers: [
    CompositeAspectsService,
    {
      inject: [CompoundPatternsService, StelliumService],
      provide: COMPOSITE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        compoundPatternsService: CompoundPatternsService,
        stelliumService: StelliumService,
      ): CompositeAspectDetector[] => [
        compoundPatternsService,
        stelliumService,
      ],
    },
  ],
})
export class CompositeAspectsModule {}
