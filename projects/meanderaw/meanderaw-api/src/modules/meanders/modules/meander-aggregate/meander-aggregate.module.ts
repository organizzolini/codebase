import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderFilterPlanModule } from "../meander-filter-plan/meander-filter-plan.module";

import { MeanderAggregateService } from "./meander-aggregate.service";

/**
 * Answers counts from the aggregate tables when they cover a request and are
 * current.
 */
@Module({
  controllers: [],
  exports: [MeanderAggregateService],
  imports: [MeanderawDatabaseModule, MeanderFilterPlanModule],
  providers: [MeanderAggregateService],
})
export class MeanderAggregateModule {}
