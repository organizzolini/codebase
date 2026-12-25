import { Module } from "@nestjs/common";

import { QuerySqlLevelService } from "./query-sql-level.service";

/** Provides the turning of a grouping into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlLevelService],
  imports: [],
  providers: [QuerySqlLevelService],
})
export class QuerySqlLevelModule {}
