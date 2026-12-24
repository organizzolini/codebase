import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import {
  PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
  SIMPLE_ASPECT_DETECTORS_TOKEN,
} from "./aspects.constants";
import { AspectsService } from "./aspects.service";
import { AspectEdgesModule } from "./modules/aspect-edges/aspect-edges.module";
import { AspectScheduleModule } from "./modules/aspect-schedule/aspect-schedule.module";
import { AspectsUtilitiesModule } from "./modules/aspects-utilities/aspects-utilities.module";
import { CompositeAspectsModule } from "./modules/composite-aspects/composite-aspects.module";
import { DeclinationAspectsModule } from "./modules/declination-aspects/declination-aspects.module";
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
  exports: [AspectsService, DeclinationAspectsModule],
  imports: [
    LoggerModule,
    AspectsUtilitiesModule,
    AspectEdgesModule,
    AspectScheduleModule,
    CompositeAspectsModule,
    DeclinationAspectsModule,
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
