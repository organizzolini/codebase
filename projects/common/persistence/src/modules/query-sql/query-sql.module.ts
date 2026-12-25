import { Module } from "@nestjs/common";

import { QuerySqlFilterModule } from "./modules/query-sql-filter/query-sql-filter.module";
import { QuerySqlLevelModule } from "./modules/query-sql-level/query-sql-level.module";
import { QuerySqlService } from "./query-sql.service";

/** Provides the building of query SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlFilterModule, QuerySqlLevelModule, QuerySqlService],
  imports: [QuerySqlFilterModule, QuerySqlLevelModule],
  providers: [QuerySqlService],
})
export class QuerySqlModule {}
