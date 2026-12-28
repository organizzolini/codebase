import { Module } from "@nestjs/common";

import {
  COMPOSITE_ASPECT_DETECTORS_TOKEN,
  COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
} from "../../aspects.constants";

import { CompositeAspectsService } from "./composite-aspects.service";
import { PolygramAspectsModule } from "./modules/polygram-aspects/polygram-aspects.module";
import { PolygramAspectsService } from "./modules/polygram-aspects/polygram-aspects.service";
import { QuadrupleAspectsModule } from "./modules/quadruple-aspects/quadruple-aspects.module";
import { QuadrupleAspectsService } from "./modules/quadruple-aspects/quadruple-aspects.service";
import { StelliumModule } from "./modules/stellium/stellium.module";
import { StelliumService } from "./modules/stellium/stellium.service";
import { TripleAspectsModule } from "./modules/triple-aspects/triple-aspects.module";
import { TripleAspectsService } from "./modules/triple-aspects/triple-aspects.service";

import type {
  CompositeAspectDetector,
  ProgressiveAspectDetector,
} from "../../aspects.types";

/**
 * Orchestrates multi-body composite aspect detection from triple patterns through stelliums.
 */
@Module({
  controllers: [],
  exports: [CompositeAspectsService],
  imports: [
    TripleAspectsModule,
    QuadrupleAspectsModule,
    PolygramAspectsModule,
    StelliumModule,
  ],
  providers: [
    CompositeAspectsService,
    {
      inject: [
        TripleAspectsService,
        QuadrupleAspectsService,
        PolygramAspectsService,
        StelliumService,
      ],
      provide: COMPOSITE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        tripleAspectsService: TripleAspectsService,
        quadrupleAspectsService: QuadrupleAspectsService,
        polygramAspectsService: PolygramAspectsService,
        stelliumService: StelliumService,
      ): CompositeAspectDetector[] => [
        tripleAspectsService,
        quadrupleAspectsService,
        polygramAspectsService,
        stelliumService,
      ],
    },
    {
      inject: [
        TripleAspectsService,
        QuadrupleAspectsService,
        PolygramAspectsService,
        StelliumService,
      ],
      provide: COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        tripleAspectsService: TripleAspectsService,
        quadrupleAspectsService: QuadrupleAspectsService,
        polygramAspectsService: PolygramAspectsService,
        stelliumService: StelliumService,
      ): ProgressiveAspectDetector[] => [
        tripleAspectsService,
        quadrupleAspectsService,
        polygramAspectsService,
        stelliumService,
      ],
    },
  ],
})
export class CompositeAspectsModule {}
