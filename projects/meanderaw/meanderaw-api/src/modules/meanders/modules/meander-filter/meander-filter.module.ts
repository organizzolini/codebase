import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderFilterPlanService } from "./meander-filter-plan.service";
import { MeanderFilterService } from "./meander-filter.service";

/**
 * Validates the rule tree a query was given and compiles it to SQL, planning
 * the rule it starts from.
 */
@Module({
  controllers: [],
  exports: [MeanderFilterPlanService, MeanderFilterService],
  imports: [MeanderawDatabaseModule],
  providers: [MeanderFilterPlanService, MeanderFilterService],
})
export class MeanderFilterModule {}
