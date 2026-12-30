import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "./modules/query-sql-filtering/query-sql-filtering.module";
import { QuerySqlGroupingModule } from "./modules/query-sql-grouping/query-sql-grouping.module";
import { QuerySqlPaginationModule } from "./modules/query-sql-pagination/query-sql-pagination.module";
import { QuerySqlSelectingModule } from "./modules/query-sql-selecting/query-sql-selecting.module";
import { QuerySqlSortingModule } from "./modules/query-sql-sorting/query-sql-sorting.module";
import { QuerySqlService } from "./query-sql.service";

/** Provides the building of query SQL. */
@Module({
  controllers: [],
  exports: [
    QuerySqlFilteringModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
    QuerySqlSelectingModule,
    QuerySqlSortingModule,
    QuerySqlService,
  ],
  imports: [
    QuerySqlFilteringModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
    QuerySqlSelectingModule,
    QuerySqlSortingModule,
  ],
  providers: [QuerySqlService],
})
export class QuerySqlModule {}
