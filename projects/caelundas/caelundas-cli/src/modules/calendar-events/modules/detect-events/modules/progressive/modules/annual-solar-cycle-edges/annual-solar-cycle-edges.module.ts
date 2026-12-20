import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { AnnualSolarCycleModule } from "../../../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.module";

import { AnnualSolarCycleEdgesService } from "./annual-solar-cycle-edges.service";

/**
 * NestJS module providing AnnualSolarCycleEdgesService, the edge finder `ProgressiveService` collects. Exports {@link AnnualSolarCycleEdgesService}.
 */
@Module({
  controllers: [],
  exports: [AnnualSolarCycleEdgesService],
  imports: [AnnualSolarCycleModule, BoundarySearchModule, EphemerisModule],
  providers: [AnnualSolarCycleEdgesService],
})
export class AnnualSolarCycleEdgesModule {}
