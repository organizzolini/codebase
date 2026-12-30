import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "../query-sql-filtering/query-sql-filtering.module";
import { QuerySqlPropertiesModule } from "../query-sql-properties/query-sql-properties.module";
import { QuerySqlSelectingModule } from "../query-sql-selecting/query-sql-selecting.module";
import { QuerySqlSortingModule } from "../query-sql-sorting/query-sql-sorting.module";

import { QuerySqlPaginationService } from "./query-sql-pagination.service";

/** Provides the turning of a sort and a page into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlPaginationService],
  imports: [
    QuerySqlFilteringModule,
    QuerySqlPropertiesModule,
    QuerySqlSelectingModule,
    QuerySqlSortingModule,
  ],
  providers: [QuerySqlPaginationService],
})
export class QuerySqlPaginationModule {}
