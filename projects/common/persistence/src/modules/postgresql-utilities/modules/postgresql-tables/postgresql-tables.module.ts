import { Module } from "@nestjs/common";

import { PostgresqlTablesService } from "./postgresql-tables.service";

/**
 * Provides PostgresqlTablesService, which qualifies and quotes table names.
 */
@Module({
  controllers: [],
  exports: [PostgresqlTablesService],
  imports: [],
  providers: [PostgresqlTablesService],
})
export class PostgresqlTablesModule {}
