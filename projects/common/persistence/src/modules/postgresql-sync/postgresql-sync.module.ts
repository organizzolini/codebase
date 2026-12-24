import { Module } from "@nestjs/common";

import { PostgresqlTablesModule } from "../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";

import { PostgresqlTransferModule } from "./modules/postgresql-transfer/postgresql-transfer.module";
import { PostgresqlSyncCommand } from "./postgresql-sync.command";

/**
 * Registers the `postgresql-sync` command, which moves a project's tables
 * from one of its databases to another, local or in the cluster.
 */
@Module({
  controllers: [],
  exports: [PostgresqlSyncCommand],
  imports: [PostgresqlTablesModule, PostgresqlTransferModule],
  providers: [PostgresqlSyncCommand],
})
export class PostgresqlSyncModule {}
