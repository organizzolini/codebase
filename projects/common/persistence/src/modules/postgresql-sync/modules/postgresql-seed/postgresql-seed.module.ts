import { Module } from "@nestjs/common";

import { ExecutionModule } from "@codebase/processes";

import { PostgresqlSeedCommand } from "./postgresql-seed.command";
import { PostgresqlSeedService } from "./postgresql-seed.service";

/**
 * Registers the `postgresql-seed` command, which gives a database project's
 * local database part of its production rows.
 */
@Module({
  controllers: [],
  exports: [PostgresqlSeedCommand, PostgresqlSeedService],
  imports: [ExecutionModule],
  providers: [PostgresqlSeedCommand, PostgresqlSeedService],
})
export class PostgresqlSeedModule {}
