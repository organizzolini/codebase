import { Module } from "@nestjs/common";

import { QuerySqlFilterService } from "./query-sql-filter.service";

/** Provides the turning of a filter tree into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlFilterService],
  imports: [],
  providers: [QuerySqlFilterService],
})
export class QuerySqlFilterModule {}
