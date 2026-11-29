import { Module } from "@nestjs/common";

import { PostgresqlSyncModule } from "../../postgresql-sync.module";

import { PostgresqlPullCommand } from "./postgresql-pull.command";

/**
 * Registers the `postgresql-pull` command, which syncs a project's tables
 * with its database in the cluster, and the sync it shares with its twin.
 */
@Module({
  controllers: [],
  exports: [PostgresqlPullCommand],
  imports: [PostgresqlSyncModule],
  providers: [PostgresqlPullCommand],
})
export class PostgresqlPullModule {}
