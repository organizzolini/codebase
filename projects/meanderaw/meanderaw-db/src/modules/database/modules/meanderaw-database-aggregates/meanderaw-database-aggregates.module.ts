import { Module } from "@nestjs/common";

import { MeanderawDatabaseAggregatesService } from "./meanderaw-database-aggregates.service";

/**
 * Provides the service that rebuilds the aggregate count tables, over the
 * data source the importing `DatabaseModule` connects.
 */
@Module({
  controllers: [],
  exports: [MeanderawDatabaseAggregatesService],
  imports: [],
  providers: [MeanderawDatabaseAggregatesService],
})
export class MeanderawDatabaseAggregatesModule {}
