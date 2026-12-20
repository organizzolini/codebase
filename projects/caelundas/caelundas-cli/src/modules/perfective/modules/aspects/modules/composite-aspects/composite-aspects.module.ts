import { Module } from "@nestjs/common";

import {
  COMPOSITE_ASPECT_DETECTORS_TOKEN,
  COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
} from "../../aspects.constants";

import { CompositeAspectsService } from "./composite-aspects.service";
import { QuadrupleAspectsModule } from "./modules/quadruple-aspects/quadruple-aspects.module";
import { QuadrupleAspectsService } from "./modules/quadruple-aspects/quadruple-aspects.service";
import { QuintupleAspectsModule } from "./modules/quintuple-aspects/quintuple-aspects.module";
import { QuintupleAspectsService } from "./modules/quintuple-aspects/quintuple-aspects.service";
import { SextupleAspectsModule } from "./modules/sextuple-aspects/sextuple-aspects.module";
import { SextupleAspectsService } from "./modules/sextuple-aspects/sextuple-aspects.service";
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
    QuintupleAspectsModule,
    SextupleAspectsModule,
    StelliumModule,
  ],
  providers: [
    CompositeAspectsService,
    {
      inject: [
        TripleAspectsService,
        QuadrupleAspectsService,
        QuintupleAspectsService,
        SextupleAspectsService,
        StelliumService,
      ],
      provide: COMPOSITE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        tripleAspectsService: TripleAspectsService,
        quadrupleAspectsService: QuadrupleAspectsService,
        quintupleAspectsService: QuintupleAspectsService,
        sextupleAspectsService: SextupleAspectsService,
        stelliumService: StelliumService,
      ): CompositeAspectDetector[] => [
        tripleAspectsService,
        quadrupleAspectsService,
        quintupleAspectsService,
        sextupleAspectsService,
        stelliumService,
      ],
    },
    {
      inject: [
        TripleAspectsService,
        QuadrupleAspectsService,
        QuintupleAspectsService,
        SextupleAspectsService,
        StelliumService,
      ],
      provide: COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        tripleAspectsService: TripleAspectsService,
        quadrupleAspectsService: QuadrupleAspectsService,
        quintupleAspectsService: QuintupleAspectsService,
        sextupleAspectsService: SextupleAspectsService,
        stelliumService: StelliumService,
      ): ProgressiveAspectDetector[] => [
        tripleAspectsService,
        quadrupleAspectsService,
        quintupleAspectsService,
        sextupleAspectsService,
        stelliumService,
      ],
    },
  ],
})
export class CompositeAspectsModule {}
