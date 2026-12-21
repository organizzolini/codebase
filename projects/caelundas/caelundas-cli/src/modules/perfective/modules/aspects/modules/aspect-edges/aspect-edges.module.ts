import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { SIMPLE_ASPECT_DETECTORS_TOKEN } from "../../aspects.constants";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";
import { MajorAspectsModule } from "../major-aspects/major-aspects.module";
import { MajorAspectsService } from "../major-aspects/major-aspects.service";
import { MinorAspectsModule } from "../minor-aspects/minor-aspects.module";
import { MinorAspectsService } from "../minor-aspects/minor-aspects.service";
import { SpecialtyAspectsModule } from "../specialty-aspects/specialty-aspects.module";
import { SpecialtyAspectsService } from "../specialty-aspects/specialty-aspects.service";

import { AspectEdgesService } from "./aspect-edges.service";

import type { SimpleAspectDetector } from "../../aspects.types";

/**
 * Completes simple aspects cut off at sweep window boundaries.
 */
@Module({
  controllers: [],
  exports: [AspectEdgesService],
  imports: [
    LoggerModule,
    EphemerisConstantsModule,
    AspectsUtilitiesModule,
    BoundarySearchModule,
    EphemerisModule,
    MajorAspectsModule,
    MinorAspectsModule,
    SpecialtyAspectsModule,
  ],
  providers: [
    AspectEdgesService,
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
  ],
})
export class AspectEdgesModule {}
