import { Module } from "@nestjs/common";

import { PostgresqlSeedCommand } from "./postgresql-seed.command";
import { PostgresqlSeedService } from "./postgresql-seed.service";

/**
 * Registers the `postgresql-seed` command, which gives a database project's
 * local database part of its production rows.
 */
@Module({
  controllers: [],
  exports: [PostgresqlSeedCommand, PostgresqlSeedService],
  imports: [],
  providers: [PostgresqlSeedCommand, PostgresqlSeedService],
})
export class PostgresqlSeedModule {}
