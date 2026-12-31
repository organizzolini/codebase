import { Module } from "@nestjs/common";

import { QuerySqlSortingService } from "./query-sql-sorting.service";

/** Provides what records are sorted by, as SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlSortingService],
  imports: [],
  providers: [QuerySqlSortingService],
})
export class QuerySqlSortingModule {}
