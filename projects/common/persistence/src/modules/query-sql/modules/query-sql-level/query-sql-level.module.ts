import { Module } from "@nestjs/common";

import { QuerySqlFilterModule } from "../query-sql-filter/query-sql-filter.module";

import { QuerySqlLevelService } from "./query-sql-level.service";

/** Provides the turning of a grouping into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlLevelService],
  imports: [QuerySqlFilterModule],
  providers: [QuerySqlLevelService],
})
export class QuerySqlLevelModule {}
