import { Module } from "@nestjs/common";

import { PostgresqlMergeLimitsService } from "./postgresql-merge-limits.service";

/**
 * Provides `PostgresqlMergeLimitsService`, which turns `--filter` conditions
 * and foreign keys into the rows each table copies.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeLimitsService],
  imports: [],
  providers: [PostgresqlMergeLimitsService],
})
export class PostgresqlMergeLimitsModule {}
