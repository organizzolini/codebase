import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "../query-sql-filtering/query-sql-filtering.module";
import { QuerySqlSelectingModule } from "../query-sql-selecting/query-sql-selecting.module";

import { QuerySqlPropertiesModule } from "./modules/query-sql-properties/query-sql-properties.module";
import { QuerySqlGroupingService } from "./query-sql-grouping.service";

/** Provides the turning of a grouping into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlGroupingService],
  imports: [
    QuerySqlFilteringModule,
    QuerySqlPropertiesModule,
    QuerySqlSelectingModule,
  ],
  providers: [QuerySqlGroupingService],
})
export class QuerySqlGroupingModule {}
