import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { EclipsesModule } from "../../../../../../../perfective/modules/eclipses/eclipses.module";

import { EclipsesEdgesService } from "./eclipses-edges.service";

/**
 * NestJS module providing EclipsesEdgesService, the edge finder `ProgressiveService` collects. Exports {@link EclipsesEdgesService}.
 */
@Module({
  controllers: [],
  exports: [EclipsesEdgesService],
  imports: [BoundarySearchModule, EclipsesModule, EphemerisModule],
  providers: [EclipsesEdgesService],
})
export class EclipsesEdgesModule {}
