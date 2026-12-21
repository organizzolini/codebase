import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderFilterPlanService } from "./meander-filter-plan.service";

/**
 * Picks the driving rule of a flat AND filter from the per-value counts and
 * checks whether a rule holds for a value.
 */
@Module({
  controllers: [],
  exports: [MeanderFilterPlanService],
  imports: [MeanderawDatabaseModule],
  providers: [MeanderFilterPlanService],
})
export class MeanderFilterPlanModule {}
