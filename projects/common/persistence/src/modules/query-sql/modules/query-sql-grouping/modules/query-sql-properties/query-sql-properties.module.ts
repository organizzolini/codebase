import { Module } from "@nestjs/common";

import { QuerySqlSortingModule } from "../../../query-sql-sorting/query-sql-sorting.module";

import { QuerySqlPropertiesService } from "./query-sql-properties.service";

/** Provides the reading of the entities headings stand for. */
@Module({
  controllers: [],
  exports: [QuerySqlPropertiesService],
  imports: [QuerySqlSortingModule],
  providers: [QuerySqlPropertiesService],
})
export class QuerySqlPropertiesModule {}
