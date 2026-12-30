import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "../query-sql-filtering/query-sql-filtering.module";

import { QuerySqlSortingService } from "./query-sql-sorting.service";

/** Provides what records are sorted by, as SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlSortingService],
  imports: [QuerySqlFilteringModule],
  providers: [QuerySqlSortingService],
})
export class QuerySqlSortingModule {}
