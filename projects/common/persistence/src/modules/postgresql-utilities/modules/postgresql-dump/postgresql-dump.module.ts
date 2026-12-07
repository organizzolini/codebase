import { Module } from "@nestjs/common";

import { PostgresqlDumpService } from "./postgresql-dump.service";

/**
 * Provides PostgresqlDumpService, which reads a dump's table of contents and
 * selects the entries a restore keeps.
 */
@Module({
  controllers: [],
  exports: [PostgresqlDumpService],
  imports: [],
  providers: [PostgresqlDumpService],
})
export class PostgresqlDumpModule {}
