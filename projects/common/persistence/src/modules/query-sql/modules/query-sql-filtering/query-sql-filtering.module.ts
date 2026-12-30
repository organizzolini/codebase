import { Module } from "@nestjs/common";

import { QuerySqlFilteringService } from "./query-sql-filtering.service";

/** Provides the turning of a filter tree into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlFilteringService],
  imports: [],
  providers: [QuerySqlFilteringService],
})
export class QuerySqlFilteringModule {}
