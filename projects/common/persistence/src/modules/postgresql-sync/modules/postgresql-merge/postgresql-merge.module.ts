import { Module } from "@nestjs/common";

import { PostgresqlMergeService } from "./postgresql-merge.service";

/**
 * Provides `PostgresqlMergeService`, which inserts and updates the rows of
 * tables from one database into another without deleting any.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeService],
  imports: [],
  providers: [PostgresqlMergeService],
})
export class PostgresqlMergeModule {}
