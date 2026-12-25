import { Module } from "@nestjs/common";

import { QuerySqlFilterModule } from "./modules/query-sql-filter/query-sql-filter.module";
import { QuerySqlService } from "./query-sql.service";

/** Provides the building of query SQL. */
@Module({
  controllers: [],
  exports: [QuerySqlFilterModule, QuerySqlService],
  imports: [QuerySqlFilterModule],
  providers: [QuerySqlService],
})
export class QuerySqlModule {}
