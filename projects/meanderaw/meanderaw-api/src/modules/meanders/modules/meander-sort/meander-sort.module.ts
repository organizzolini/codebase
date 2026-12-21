import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderSortService } from "./meander-sort.service";

/**
 * Resolves the sorts a `meanders` query names into the orders and joins that
 * page the meanders.
 */
@Module({
  controllers: [],
  exports: [MeanderSortService],
  imports: [MeanderawDatabaseModule],
  providers: [MeanderSortService],
})
export class MeanderSortModule {}
