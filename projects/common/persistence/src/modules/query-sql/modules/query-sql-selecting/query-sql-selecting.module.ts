import { Module } from "@nestjs/common";

import { QuerySqlSelectingService } from "./query-sql-selecting.service";

/** Provides what a query reads of its records, as SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlSelectingService],
  imports: [],
  providers: [QuerySqlSelectingService],
})
export class QuerySqlSelectingModule {}
