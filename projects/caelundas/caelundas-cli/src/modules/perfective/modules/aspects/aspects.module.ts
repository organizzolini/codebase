import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import {
  PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
  SIMPLE_ASPECT_DETECTORS_TOKEN,
} from "./aspects.constants";
import { AspectsService } from "./aspects.service";
import { AspectEdgesModule } from "./modules/aspect-edges/aspect-edges.module";
import { AspectsUtilitiesModule } from "./modules/aspects-utilities/aspects-utilities.module";
import { CompositeAspectsModule } from "./modules/composite-aspects/composite-aspects.module";
import { MajorAspectsModule } from "./modules/major-aspects/major-aspects.module";
import { MajorAspectsService } from "./modules/major-aspects/major-aspects.service";
import { MinorAspectsModule } from "./modules/minor-aspects/minor-aspects.module";
import { MinorAspectsService } from "./modules/minor-aspects/minor-aspects.service";
import { SpecialtyAspectsModule } from "./modules/specialty-aspects/specialty-aspects.module";
import { SpecialtyAspectsService } from "./modules/specialty-aspects/specialty-aspects.service";

import type {
  ProgressiveAspectDetector,
  SimpleAspectDetector,
} from "./aspects.types";

/**
 * NestJS module for astronomical aspect detection.
 * Orchestrates all aspect-type sub-modules and exports {@link AspectsService} which
 * composes 2-body and multi-body pattern detection across the full aspect taxonomy.
 */
@Module({
  controllers: [],
  exports: [AspectsService],
  imports: [
    LoggerModule,
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    BoundarySearchModule,
    EphemerisModule,
    AspectEdgesModule,
    CompositeAspectsModule,
    MajorAspectsModule,
    MinorAspectsModule,
    SpecialtyAspectsModule,
  ],
  providers: [
    AspectsService,
    {
      inject: [
        MajorAspectsService,
        MinorAspectsService,
        SpecialtyAspectsService,
      ],
      provide: SIMPLE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        majorAspectsService: MajorAspectsService,
        minorAspectsService: MinorAspectsService,
        specialtyAspectsService: SpecialtyAspectsService,
      ): SimpleAspectDetector[] => [
        majorAspectsService,
        minorAspectsService,
        specialtyAspectsService,
      ],
    },
    {
      inject: [
        MajorAspectsService,
        MinorAspectsService,
        SpecialtyAspectsService,
      ],
      provide: PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
      useFactory: (
        majorAspectsService: MajorAspectsService,
        minorAspectsService: MinorAspectsService,
        specialtyAspectsService: SpecialtyAspectsService,
      ): ProgressiveAspectDetector[] => [
        majorAspectsService,
        minorAspectsService,
        specialtyAspectsService,
      ],
    },
  ],
})
export class AspectsModule {}
