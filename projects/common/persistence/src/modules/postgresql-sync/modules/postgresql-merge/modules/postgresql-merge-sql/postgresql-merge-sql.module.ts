import { Module } from "@nestjs/common";

import { PostgresqlMergeSqlService } from "./postgresql-merge-sql.service";

/**
 * Provides `PostgresqlMergeSqlService`, which builds the SQL statements of a merge.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeSqlService],
  imports: [],
  providers: [PostgresqlMergeSqlService],
})
export class PostgresqlMergeSqlModule {}
