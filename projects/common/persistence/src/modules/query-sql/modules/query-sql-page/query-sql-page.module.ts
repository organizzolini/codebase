import { Module } from "@nestjs/common";

import { QuerySqlFilterModule } from "../query-sql-filter/query-sql-filter.module";

import { QuerySqlPageService } from "./query-sql-page.service";

/** Provides the turning of a sort and a page into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlPageService],
  imports: [QuerySqlFilterModule],
  providers: [QuerySqlPageService],
})
export class QuerySqlPageModule {}
