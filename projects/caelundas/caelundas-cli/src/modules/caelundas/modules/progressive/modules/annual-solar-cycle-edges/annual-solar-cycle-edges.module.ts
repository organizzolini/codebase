import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { AnnualSolarCycleModule } from "../../../perfective/modules/annual-solar-cycle/annual-solar-cycle.module";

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
