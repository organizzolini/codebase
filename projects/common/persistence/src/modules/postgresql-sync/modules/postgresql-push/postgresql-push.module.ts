import { Module } from "@nestjs/common";

import { PostgresqlSyncModule } from "../../postgresql-sync.module";

import { PostgresqlPushCommand } from "./postgresql-push.command";

/**
 * Registers the `postgresql-push` command, which syncs a project's tables
 * with its database in the cluster, and the sync it shares with its twin.
 */
@Module({
  controllers: [],
  exports: [PostgresqlPushCommand],
  imports: [PostgresqlSyncModule],
  providers: [PostgresqlPushCommand],
})
export class PostgresqlPushModule {}
