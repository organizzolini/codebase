import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderFilterPlanModule } from "../meander-filter-plan/meander-filter-plan.module";

import { MeanderFilterService } from "./meander-filter.service";

/**
 * Validates the rule tree a query was given and compiles it to SQL, planning
 * the rule it starts from.
 */
@Module({
  controllers: [],
  exports: [MeanderFilterService],
  imports: [MeanderawDatabaseModule, MeanderFilterPlanModule],
  providers: [MeanderFilterService],
})
export class MeanderFilterModule {}
