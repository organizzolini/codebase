import { Module } from "@nestjs/common";

import { QuerySqlEntityModule } from "../query-sql-entity/query-sql-entity.module";

import { QuerySqlFilteringService } from "./query-sql-filtering.service";

/** Provides the turning of a filter tree into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlFilteringService],
  imports: [QuerySqlEntityModule],
  providers: [QuerySqlFilteringService],
})
export class QuerySqlFilteringModule {}
