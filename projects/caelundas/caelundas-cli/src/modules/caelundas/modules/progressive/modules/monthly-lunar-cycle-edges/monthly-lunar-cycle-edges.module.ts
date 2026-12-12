import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { MonthlyLunarCycleModule } from "../../../perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.module";

import { MonthlyLunarCycleEdgesService } from "./monthly-lunar-cycle-edges.service";

/**
 * NestJS module providing MonthlyLunarCycleEdgesService, the edge finder `ProgressiveService` collects. Exports {@link MonthlyLunarCycleEdgesService}.
 */
@Module({
  controllers: [],
  exports: [MonthlyLunarCycleEdgesService],
  imports: [BoundarySearchModule, EphemerisModule, MonthlyLunarCycleModule],
  providers: [MonthlyLunarCycleEdgesService],
})
export class MonthlyLunarCycleEdgesModule {}
