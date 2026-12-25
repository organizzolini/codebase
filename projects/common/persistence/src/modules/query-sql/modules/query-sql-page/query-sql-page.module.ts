import { Module } from "@nestjs/common";

import { QuerySqlPageService } from "./query-sql-page.service";

/** Provides the turning of a sort and a page into SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlPageService],
  imports: [],
  providers: [QuerySqlPageService],
})
export class QuerySqlPageModule {}
