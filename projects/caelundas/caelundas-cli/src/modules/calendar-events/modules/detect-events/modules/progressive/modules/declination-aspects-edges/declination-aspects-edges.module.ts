import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { DeclinationAspectsModule } from "../../../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.module";

import { DeclinationAspectsEdgesService } from "./declination-aspects-edges.service";

/**
 * NestJS module providing DeclinationAspectsEdgesService, the edge finder `ProgressiveService` collects. Exports {@link DeclinationAspectsEdgesService}.
 */
@Module({
  controllers: [],
  exports: [DeclinationAspectsEdgesService],
  imports: [
    BoundarySearchModule,
    DeclinationAspectsModule,
    EphemerisModule,
    LoggerModule,
  ],
  providers: [DeclinationAspectsEdgesService],
})
export class DeclinationAspectsEdgesModule {}
