import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderAggregateModule } from "../meander-aggregate/meander-aggregate.module";
import { MeanderSortModule } from "../meander-sort/meander-sort.module";

import { MeanderQueryService } from "./meander-query.service";

/**
 * Builds the keyset-paged query over the meanders table, decodes cursors, and
 * counts matching meanders from the aggregate tables or the meanders.
 */
@Module({
  controllers: [],
  exports: [MeanderQueryService],
  imports: [
    GraphqlServerModule,
    MeanderAggregateModule,
    MeanderSortModule,
    MeanderawDatabaseModule,
  ],
  providers: [MeanderQueryService],
})
export class MeanderQueryModule {}
