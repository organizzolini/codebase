import { Module } from "@nestjs/common";

import { QuerySqlEntityModule } from "../query-sql-entity/query-sql-entity.module";
import { QuerySqlFilteringModule } from "../query-sql-filtering/query-sql-filtering.module";
import { QuerySqlPropertiesModule } from "../query-sql-properties/query-sql-properties.module";
import { QuerySqlSelectingModule } from "../query-sql-selecting/query-sql-selecting.module";

import { QuerySqlGroupingService } from "./query-sql-grouping.service";

/** Provides the turning of a grouping into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlGroupingService],
  imports: [
    QuerySqlEntityModule,
    QuerySqlFilteringModule,
    QuerySqlPropertiesModule,
    QuerySqlSelectingModule,
  ],
  providers: [QuerySqlGroupingService],
})
export class QuerySqlGroupingModule {}
