import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";
import { SimpleAspectsModule } from "../simple-aspects/simple-aspects.module";

import { AspectEdgesService } from "./aspect-edges.service";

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
    SimpleAspectsModule,
  ],
  providers: [AspectEdgesService],
})
export class AspectEdgesModule {}
