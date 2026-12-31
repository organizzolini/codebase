import { Module } from "@nestjs/common";

import { QuerySqlEntityModule } from "../query-sql-entity/query-sql-entity.module";
import { QuerySqlSortingModule } from "../query-sql-sorting/query-sql-sorting.module";

import { QuerySqlPropertiesService } from "./query-sql-properties.service";

/** Provides the reading of the entities headings stand for. */
@Module({
  controllers: [],
  exports: [QuerySqlPropertiesService],
  imports: [QuerySqlEntityModule, QuerySqlSortingModule],
  providers: [QuerySqlPropertiesService],
})
export class QuerySqlPropertiesModule {}
