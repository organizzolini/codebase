import { Module } from "@nestjs/common";

import { PostgresqlMergeSqlModule } from "../postgresql-merge-sql/postgresql-merge-sql.module";

import { PostgresqlMergeRowsService } from "./postgresql-merge-rows.service";

/**
 * Provides `PostgresqlMergeRowsService`, which merges a table's rows a page
 * at a time and writes its deferred links.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeRowsService],
  imports: [PostgresqlMergeSqlModule],
  providers: [PostgresqlMergeRowsService],
})
export class PostgresqlMergeRowsModule {}
