import { Module } from "@nestjs/common";

import { QuerySqlEntityService } from "./query-sql-entity.service";

/** Provides the headings of records and the entities they stand for. */
@Module({
  controllers: [],
  exports: [QuerySqlEntityService],
  imports: [],
  providers: [QuerySqlEntityService],
})
export class QuerySqlEntityModule {}
