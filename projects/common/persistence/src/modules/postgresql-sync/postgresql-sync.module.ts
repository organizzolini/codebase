import { Module } from "@nestjs/common";

import { PostgresqlUtilitiesModule } from "../postgresql-utilities/postgresql-utilities.module";

import { PostgresqlMergeModule } from "./modules/postgresql-merge/postgresql-merge.module";
import { PostgresqlPortForwardModule } from "./modules/postgresql-port-forward/postgresql-port-forward.module";
import { PostgresqlSyncService } from "./postgresql-sync.service";

/**
 * Provides `PostgresqlSyncService`, which the `postgresql-push` and
 * `postgresql-pull` commands share to move a project's tables between its
 * local database and its database in the cluster.
 */
@Module({
  controllers: [],
  exports: [PostgresqlSyncService],
  imports: [
    PostgresqlMergeModule,
    PostgresqlPortForwardModule,
    PostgresqlUtilitiesModule,
  ],
  providers: [PostgresqlSyncService],
})
export class PostgresqlSyncModule {}
