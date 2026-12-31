import { Module } from "@nestjs/common";

import { QuerySqlEntityModule } from "./modules/query-sql-entity/query-sql-entity.module";
import { QuerySqlFilteringModule } from "./modules/query-sql-filtering/query-sql-filtering.module";
import { QuerySqlGroupingModule } from "./modules/query-sql-grouping/query-sql-grouping.module";
import { QuerySqlPaginationModule } from "./modules/query-sql-pagination/query-sql-pagination.module";
import { QuerySqlPropertiesModule } from "./modules/query-sql-properties/query-sql-properties.module";
import { QuerySqlSelectingModule } from "./modules/query-sql-selecting/query-sql-selecting.module";
import { QuerySqlSortingModule } from "./modules/query-sql-sorting/query-sql-sorting.module";
import { QuerySqlService } from "./query-sql.service";

/** Provides the building of query SQL. */
@Module({
  controllers: [],
  exports: [
    QuerySqlEntityModule,
    QuerySqlFilteringModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
    QuerySqlPropertiesModule,
    QuerySqlSelectingModule,
    QuerySqlSortingModule,
    QuerySqlService,
  ],
  imports: [
    QuerySqlEntityModule,
    QuerySqlFilteringModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
    QuerySqlPropertiesModule,
    QuerySqlSelectingModule,
    QuerySqlSortingModule,
  ],
  providers: [QuerySqlService],
})
export class QuerySqlModule {}
