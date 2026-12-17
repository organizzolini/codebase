import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderFilterModule } from "../meander-filter/meander-filter.module";

import { MeanderAggregateService } from "./meander-aggregate.service";

/**
 * Answers counts from the aggregate tables when they cover a request and are
 * current.
 */
@Module({
  controllers: [],
  exports: [MeanderAggregateService],
  imports: [MeanderawDatabaseModule, MeanderFilterModule],
  providers: [MeanderAggregateService],
})
export class MeanderAggregateModule {}
